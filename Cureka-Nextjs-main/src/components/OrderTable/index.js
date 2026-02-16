import React,{ memo, useEffect } from "react";
import BTable from "react-bootstrap/Table";
import {
  FaArrowLeft,
  FaArrowRight,
  FaSortUp,
  FaStepBackward,
  FaStepForward
} from "react-icons/fa";
import { FaSortDown } from "react-icons/fa6";
import { usePagination, useSortBy, useTable } from "react-table";
import styles from "./styles.module.scss";

export default memo(function RTable({
  columns,
  data,
  fetchData,      
  loading, // ✅ function to fetch data from API
  pageCount: controlledPageCount, // ✅ total pages from server
}) {
  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    prepareRow,
    page,
    canPreviousPage,
    canNextPage,
    gotoPage,
    nextPage,
    previousPage,
    setPageSize,
    state: { pageIndex, pageSize },
  } = useTable(
    {
      columns,
      data,
      manualPagination: true, // ✅ tells React Table we're handling pagination externally
      pageCount: controlledPageCount,
      disableSortBy: true,
      autoResetPage: false,
      initialState: { pageIndex: 0 },
    },
    useSortBy,
    usePagination
  );

  // ✅ Fetch data whenever page or pageSize changes
   React.useEffect(() => {
    if (fetchData) {
      fetchData({ pageIndex, pageSize });
    }
  }, [fetchData, pageIndex, pageSize]);

  return (
    <div>
      <div className={styles.tableWrapper}>
        <div className="table-scroll">
          <BTable striped size="sm" {...getTableProps()} className={styles.table}>
            <thead>
              {headerGroups.map((headerGroup) => (
                <tr key={headerGroup.id} {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map((column) => (
                    <th
                      key={column.id}
                      {...column.getHeaderProps(column.getSortByToggleProps())}
                      className={styles.tableHeader}
                    >
                      {column.render("Header")}
                      <span className={styles.headerSortIcon}>
                        {column.isSorted ? (
                          column.isSortedDesc ? (
                            <FaSortDown />
                          ) : (
                            <FaSortUp />
                          )
                        ) : (
                          ""
                        )}
                      </span>
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody {...getTableBodyProps()}>
              {loading ? (
                <tr>
                  <td colSpan={columns.length} style={{ textAlign: "center" }}>
                    Loading...
                  </td>
                </tr>
              ) : page.length > 0 ? (
                page.map((row, i) => {
                  prepareRow(row);
                  return (
                    <tr key={i} {...row.getRowProps()} className={styles.tableRow}>
                      {row.cells.map((cell, i) => (
                        <td key={i} {...cell.getCellProps()}>
                          {cell.render("Cell")}
                        </td>
                      ))}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={columns.length} style={{ textAlign: "center" }}>
                    No data found
                  </td>
                </tr>
              )}
            </tbody>
          </BTable>
        </div>
      </div>

      {/* ✅ Pagination Controls */}
      <div className={`pagination ${styles.pagination}`} style={{ marginTop: "10px" }}>
        <button
          className={styles.paginationButton}
          onClick={() => gotoPage(0)}
          disabled={!canPreviousPage}
        >
          <FaStepBackward />
        </button>
        <button
          className={styles.paginationButton}
          onClick={() => previousPage()}
          disabled={!canPreviousPage}
        >
          <FaArrowLeft />
        </button>
        <button
          className={styles.paginationButton}
          onClick={() => nextPage()}
          disabled={!canNextPage}
        >
          <FaArrowRight />
        </button>
        <button
          className={styles.paginationButton}
          onClick={() => gotoPage(controlledPageCount - 1)}
          disabled={!canNextPage}
        >
          <FaStepForward />
        </button>
        <span>
          &nbsp; Page{" "}
          <strong>
            {pageIndex + 1} of {controlledPageCount || 1}
          </strong>{" "}
          &nbsp;<br />| Go to page:{" "}
          <input
            type="number"
            min="1"
            max={controlledPageCount}
            defaultValue={pageIndex + 1}
            onChange={(e) => {
              const page = e.target.value ? Number(e.target.value) - 1 : 0;
              gotoPage(page);
            }}
            style={{ width: "90px" }}
          />
        </span>
        <select
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
          }}
        >
          {[10, 20, 30, 40, 50].map((pageSize) => (
            <option key={pageSize} value={pageSize}>
              Show {pageSize}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
});
