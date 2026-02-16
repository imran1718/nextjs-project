import logo from "../../assets/images/logo.svg";
import Image from "next/image";

export default function Header() {
  return (
    <>
      <div className="container-fluid">
        <div className="border-bottom">
          <div className="container px-0" id="header">
            <nav className="justify-content-between navbar navbar-expand-lg navbar-light bg-white pb-3 px-0 pr-0">
              <div className="mobilelogo">
                <button
                  className="navbar-toggler"
                  type="button"
                  data-target="#mySidenav"
                  aria-controls="navbarNav"
                  aria-expanded="false"
                  aria-label="Toggle navigation"
                  onClick="openNav()"
                >
                  <span className="navbar-toggler-icon"></span>
                </button>

                <a className="navbar-brand" href="index">
                  <Image
                    className="img-fluid"
                    src={logo}
                    width={112}
                    height={47}
                    alt="cureka-logo"
                  />
                </a>
              </div>
              <h3 style={{ float: "right" }} className="align-self-end">
                Dashboard
              </h3>
            </nav>
          </div>
        </div>
      </div>
    </>
  );
}
