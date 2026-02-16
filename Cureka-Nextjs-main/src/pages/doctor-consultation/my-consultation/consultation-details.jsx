"use client";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import Image from "next/image";
import calendar from "../../../assets/images/calendar.svg";
import clock from "../../../assets/images/consultation/myconsultaion/clock.svg";
import online from "../../../assets/images/consultation/myconsultaion/online-user.svg";
import invoice from "../../../assets/images/consultation/myconsultaion/invoice.svg";
import download from "../../../assets/images/consultation/myconsultaion/download.svg";
import backArrow from "../../../assets/images/consultation/myconsultaion/backArrow.svg";
import doctorImg from "../../../assets/images/consultation/general/doctor2.svg";
import avatar from "../../../assets/images/consultation/myconsultaion/avatar.svg";
import report from "../../../assets/images/consultation/myconsultaion/report.svg";

const ConsultationDetailsPage = ({ doctor, onBack }) => {
  return (
    <Container
      fluid
      className="p-0 consultation-details-page"
      style={{  minHeight: "100vh" }}
    >
      {/* Header - Back + Title */}
      <div className="d-flex align-items-center mb-3 px-3 pt-3">
        <Button
          variant="link"
          className="p-0 me-2 text-decoration-none"
          onClick={onBack}
        >
          <Image src={backArrow} alt="Back" width={18} height={18} />
        </Button>
        <h5 className="fw-bold mb-0">Details</h5>
      </div>

      <Row className="px-3 pb-4 pt-4 rounded-4 justify-content-between" style={{backgroundColor: "#EAF4FF"}}>
        {/* Left Column - Booking Info */}
        <Col md={5}>
          <Card className="p-3 shadow-sm border-0 bg-white mb-3 rounded-4">
            <h6 className="fw-bold mb-3">Booking Info</h6>
            <div className="d-flex align-items-start mb-2">
              <Image
                src={calendar}
                alt="calendar"
                width={18}
                height={18}
                className="me-2 mt-1"
              />
              <span>Wednesday, 28th May 2025</span>
            </div>
            <div className="d-flex align-items-start mb-2">
              <Image
                src={clock}
                alt="clock"
                width={18}
                height={18}
                className="me-2 mt-1"
              />
              <span>11:00 AM – 11:15 AM</span>
            </div>
            <div className="d-flex align-items-start mb-3">
              <Image
                src={online}
                alt="online"
                width={18}
                height={18}
                className="me-2 mt-1"
              />
              <span>Online</span>
            </div>
            <Button
              variant="outline-warning"
              className="w-100 fw-semibold rounded-3"
            >
              Join
            </Button>
          </Card>
        </Col>

        {/* Right Column - Doctor, Patient, Invoice, Payment */}
        <Col md={7}>
          {/* Doctor Details */}
          <Row className="mb-4">
            <Col>
              <Card className="p-3 shadow-sm border-0 bg-white rounded-4">
                <h6 className="fw-bold mb-3">Doctor Details</h6>
                <div className="d-flex align-items-center">
                  <Image src={doctorImg} alt="Doctor" width={100} height={100} className="rounded-circle me-3" />
                  <div>
                    <h6 className="fw-bold mb-0">{doctor?.name || "Dr. Sneha Kapoor"}</h6>
                    <div className="text-primary small">{doctor?.specialization || "General Physician"}</div>
                    <div className="small text-muted">{doctor?.qualification || "MBBS – AIIMS Delhi"}</div>
                    <div className="small text-muted">{doctor?.experience || "9+ Years"}</div>
                    <div className="small text-muted">{doctor?.languages || "English, Hindi"}</div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Patient Details */}
          <Row className="mb-4">
            <Col>
              <Card className="p-3 shadow-sm border-0 bg-white rounded-4">
                <h6 className="fw-bold mb-3">Patient Details</h6>
                <div className="d-flex align-items-center mb-3">
                  <Image src={avatar} alt="Avatar" width={50} height={50} className="rounded-circle me-3" />
                  <div>
                    <h6 className="fw-bold mb-0">Ananya</h6>
                    <div className="small text-muted">Age: 29 | Female</div>
                    <div className="small text-muted">+91 98765 43210</div>
                  </div>
                </div>

                {/* Reports */}
                <div className="d-flex flex-wrap gap-2">
                  <Button variant="outline-primary" size="sm">Blood report.pdf</Button>
                  <Button variant="outline-primary" size="sm">Thyroid report.pdf</Button>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Get Invoice */}
          <Row className="mb-4">
            <Col>
              <Card className="p-3 shadow-sm border-0 bg-white rounded-4">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="d-flex align-items-center">
                    <Image src={invoice} alt="invoice" width={18} height={18} className="me-2" />
                    <span className="fw-semibold">Get Invoice</span>
                  </div>
                  <Button variant="link" className="p-0">
                    <Image src={download} alt="download" width={18} height={18} />
                  </Button>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Payment Details */}
          <Row className="mb-4">
            <Col>
              <Card className="p-3 shadow-sm border-0 bg-white rounded-4">
                <h6 className="fw-bold mb-3">Payment Details</h6>
                <div className="payment-details">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Sub Total</span>
                    <span>₹899</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2 text-success">
                    <span>Discount (100 off)</span>
                    <span>-₹100</span>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span>Booking Charges</span>
                    <span className="text-success">Free</span>
                  </div>
                  <div className="d-flex justify-content-between fw-bold border-top pt-2 mb-3">
                    <span>Total</span>
                    <span>₹799</span>
                  </div>
                  <div className="alert alert-success p-2 small text-center mb-3">
                    You just saved ₹100 on this booking!
                  </div>
                  <div className="text-muted small">
                    Paid via
                    <div>
                      <span className="text-dark fw-semibold">Credit Card</span>
                    </div>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default ConsultationDetailsPage;