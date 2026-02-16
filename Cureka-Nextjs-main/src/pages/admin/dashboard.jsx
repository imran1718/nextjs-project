'use client';
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  ArcElement, CategoryScale, Chart as ChartJS,
  Legend, LineElement, LinearScale, PointElement, Title, Tooltip
} from 'chart.js';
import dynamic from 'next/dynamic';
import Image from "next/image";
import { useSelector } from "react-redux";
import * as XLSX from 'xlsx';
import shopping from "../../assets/svg-components/bag-shopping-solid.svg";
import dollar from "../../assets/svg-components/dollar-sign-solid.svg";
import file from "../../assets/svg-components/file-contract-solid.svg";
import users from "../../assets/svg-components/users-solid.svg";
import AdminBreadcrumbs from "../../components/admin/AdminBreadcrumbs";
import { env } from "../../config/env.config";
import { pagePaths } from "../../routes/constant";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "../../layouts/AdminDashboardLayout";
import 'react-datetime/css/react-datetime.css';
 import Head from "next/head";

// Register ChartJS components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

// Dynamic imports for components that cause hydration issues
const DateTime = dynamic(
  () => import("react-datetime").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <input placeholder="Loading date picker..." />
  }
);

const RTable = dynamic(
  () => import("../../components/Table/index").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <p>Loading table...</p>
  }
);

const DashboardChart = dynamic(
  () => import('../../components/admin/DashboardChart').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <p>Loading chart...</p>
  }
);

const ChartComponents = dynamic(
  () => import('react-chartjs-2').then((mod) => ({
    Line: mod.Line,
    Pie: mod.Pie
  })),
  { ssr: false }
);

const DashboardPage = () => {
  const { isAdminStatus } = useSelector((state) => state.auth);
  const [getSalesList, setGetSalesList] = useState({});
  const [getProductsRevenueList, setGetProductsRevenueList] = useState({});
  const [selectedFromDate, setSelectedFromDate] = useState(null);
  const [selectedToDate, setSelectedToDate] = useState(null);
  const [selectedProRevFromDate, setSelectedProRevFromDate] = useState(null);
  const [selectedProRevToDate, setSelectedProRevToDate] = useState(null);
  const [isMounted, setIsMounted] = useState(false);
  const [ChartComponentsLoaded, setChartComponentsLoaded] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    import('react-chartjs-2').then(mod => {
      setChartComponentsLoaded({
        Line: mod.Line,
        Pie: mod.Pie
      });
    });

    const fetchData = async () => {
      try {
        const [salesResponse, productsResponse] = await Promise.all([
          axios.get(`${env.REACT_SERVER_BASE_URL}/api/v1/dashboard/dashboard`),
          axios.get(`${env.REACT_SERVER_BASE_URL}/api/v1/dashboard/overview`)
        ]);
        setGetSalesList(salesResponse?.data?.results || {});
        setGetProductsRevenueList(productsResponse?.data?.results || {});
        console.log("Products Revenue List:", productsResponse?.data?.results);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  const pieChartData = {
    labels: getProductsRevenueList?.top5CategoryWiseData?.map(item => item.key) || [],
    datasets: [
      {
        label: 'Sales',
        data: getProductsRevenueList?.top5CategoryWiseData?.map(item => item.value) || [],
        backgroundColor: [
          'rgba(0, 227, 150, 1)',
          'rgba(254, 176, 25, 1)',
          'rgba(0, 143, 251, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)'
        ],
        borderColor: [
          'rgba(255,255,255, 1)',
          'rgba(255,255,255, 1)',
          'rgba(255,255,255, 1)',
          'rgba(255,255,255, 1)',
          'rgba(255,255,255, 1)'
        ],
        borderWidth: 1
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
      },
    },
  };

  const labels = getProductsRevenueList?.salesOverview?.map(item => item.month) || [];
  const totalVisitorsData = getProductsRevenueList?.salesOverview?.map(item => item.visitorsCount) || [];
  const totalSalesData = getProductsRevenueList?.salesOverview?.map(item => parseFloat(item.sales)) || [];

  const lineData = {
    labels,
    datasets: [
      {
        label: 'Total Visitors',
        data: totalVisitorsData,
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      },
      {
        label: 'Total Sales',
        data: totalSalesData,
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
    ],
  };

  const categoryColumns = useMemo(
    () => [
      {
        Header: "Name",
        accessor: "key",
      },
      {
        Header: "Purchased",
        accessor: "value",
      },
    ],
    []
  );

  const brandColumns = useMemo(
    () => [
      {
        Header: "Name",
        accessor: "key",
      },
      {
        Header: "Purchased",
        accessor: "value",
      },
    ],
    []
  );

  const concernColumns = useMemo(
    () => [
      {
        Header: "Name",
        accessor: "key",
      },
      {
        Header: "Purchased",
        accessor: "value",
      },
    ],
    []
  );

  const handleFromDateChange = (date) => {
    setSelectedFromDate(date);
  };

  const handleToDateChange = async (date) => {
    setSelectedToDate(date);
    if (date) {
      const encodedstartDate = encodeURIComponent(selectedFromDate?.format('YYYY-MM-DD h:mm:ss'));
      const encodedendtDate = encodeURIComponent(date?.format('YYYY-MM-DD h:mm:ss'));

      if (encodedstartDate && encodedendtDate) {
        try {
          const url = `${env.REACT_SERVER_BASE_URL}/api/v1/dashboard/dashboard?start_date=${encodedstartDate}&end_date=${encodedendtDate}`;
          const response = await axios.get(url);
          setGetSalesList(response?.data?.results || {});

          const url2 = `${env.REACT_SERVER_BASE_URL}/api/v1/dashboard/overview?start_date=${encodedstartDate}&end_date=${encodedendtDate}`;
          const responseData = await axios.get(url2);
          setGetProductsRevenueList(responseData?.data?.results || {});
        } catch (error) {
          console.error('Error fetching data:', error);
        }
      }
    }
  };

  const exportToSalesExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const arrayData = [getSalesList];
      const worksheet = XLSX.utils.json_to_sheet(arrayData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales');
      XLSX.writeFile(workbook, 'Sales.xlsx');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
    }
  };

  if (!isMounted || !ChartComponentsLoaded) {
    return (
      <div className={styles.container}>
        <AdminBreadcrumbs items={[{ path: "/admin/dashboard", label: "Dashboard" }]} />
        <div>Loading dashboard...</div>
      </div>
    );
  }

  const { Line: LineChart, Pie: PieChart } = ChartComponentsLoaded;

  return (
    <AdminDashboardLayout>
      <Head>
          <title>Cureka | Dashboard</title>
          <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
          <link rel="icon" href="/fav.png" />
          <meta property="og:type" content="website" />
          <meta property="og:title" content="Cureka" />
          <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
          <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
        </Head>
    <div className={styles.container}>
      <AdminBreadcrumbs items={[{ path: "/admin/dashboard", label: "Dashboard" }]} />
      {isAdminStatus == 1 ? (
        <>
          <div className="row">
            <div className="col-lg-3">
              <div className={styles.dashboard}>
                <DateTime
                  value={selectedFromDate}
                  onChange={handleFromDateChange}
                  inputProps={{ placeholder: "Select From Date" }}
                  dateFormat="YYYY-MM-DD"
                  timeFormat="HH:mm:ss"
                />
              </div>
            </div>
            <div className="col-lg-3">
              <div className={styles.dashboard}>
                <DateTime
                  value={selectedToDate}
                  onChange={handleToDateChange}
                  inputProps={{ placeholder: "Select To Date" }}
                  dateFormat="YYYY-MM-DD"
                  timeFormat="HH:mm:ss"
                />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <div className="d-flex justify-content-between">
                    <div className="d-flex">
                      <div className={styles.circle}>
                        <Image className={styles.icon} src={shopping.src} width={25} height={25} alt="Shopping" />
                      </div>
                      <div className="ml-3">
                        <p>Total Sales</p>
                        <h5 className={styles.sales}>{getSalesList?.totalSales || 0}</h5>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <div className="d-flex justify-content-between">
                    <div className="d-flex">
                      <div className={styles.circleone}>
                        <Image className={styles.icon} src={dollar.src} width={25} height={25} alt="Dollar" />
                      </div>
                      <div className="ml-3">
                        <p>Total Income</p>
                        <h5 className={styles.sales}>
                          {getSalesList?.totalIncome || 0}
                        </h5>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <div className="d-flex justify-content-between">
                    <div className="d-flex">
                      <div className={styles.circletwo}>
                        <Image className={styles.icon} src={file.src} width={25} height={25} alt="File" />
                      </div>
                      <div className="ml-3">
                        <p>Current Day Sales</p>
                        <h5 className={styles.sales}>{getSalesList?.currentDaySales || 0}</h5>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <div className="d-flex justify-content-between">
                    <div className="d-flex">
                      <div className={styles.circlethree}>
                        <Image className={styles.icon} src={users.src} width={25} height={25} alt="Users" />
                      </div>
                      <div className="ml-3">
                        <p>Total Visitors</p>
                        <h5 className={styles.sales}>{getSalesList?.vistorsCount || 0}</h5>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-4">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <h5 className={styles.sales}>Products overview</h5>
                  {getProductsRevenueList?.top5CategoryWiseData?.length > 0 ? (
                    <PieChart data={pieChartData} />
                  ) : (
                    <p>No data found</p>
                  )}
                </div>
              </div>
            </div>
            <div className="col-lg-8">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <h5 className={styles.sales}>Sales Overview</h5>
                  <LineChart options={options} data={lineData} />
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-12">
              <div className={styles.dashboard}>
                <h5 className={styles.sales}>Total Earnings</h5>
                <DashboardChart barData={getProductsRevenueList?.totalEarnings} />
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <h5 className={styles.sales}>Category Data</h5>
                  {getProductsRevenueList?.categoryByData?.length > 0 ? (
                    <RTable columns={categoryColumns} data={getProductsRevenueList?.categoryByData || []} />
                  ) : (
                    <p className={styles.noRecordFoundMessage}>No Category Data found</p>
                  )}
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <h5 className={styles.sales}>Brand Data</h5>
                  {getProductsRevenueList?.brandByData?.length > 0 ? (
                    <RTable columns={brandColumns} data={getProductsRevenueList?.brandByData || []} />
                  ) : (
                    <p className={styles.noRecordFoundMessage}>No Brand Data found</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <div className="col-lg-6">
              <div className={styles.card}>
                <div className={styles.dashboard}>
                  <h5 className={styles.sales}>Concern Data</h5>
                  {getProductsRevenueList?.concernData?.length > 0 ? (
                    <RTable columns={concernColumns} data={getProductsRevenueList?.concernData || []} />
                  ) : (
                    <p className={styles.noRecordFoundMessage}>No Concern Data found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "70vh", textAlign: "center" }}>
          <h1>Welcome To The Admin Dashboard</h1>
        </div>
      )}
    </div>
     </AdminDashboardLayout>
  );
};

export default DashboardPage;