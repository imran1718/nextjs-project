import Button from "react-bootstrap/Button";
import { useDispatch } from "react-redux";
import Link from "next/link";
import { setIsLoggedIn } from "../../../redux/slices/auth.slice";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.scss";
import Image from "next/image";
import logo from "../../../assets/images/cureka-admin-logo.svg"; 
export default function AdminHeader() {
  const dispatch = useDispatch();

  const onLogout = () => {
    dispatch(setIsLoggedIn(false));
  };

  return (
    <nav className={styles.container}>
      <Link className={styles.homeLink} href="/admin/dashboard">
        <Image
          src={logo}
          alt="Logo"
          width={200}
          height={50}
          className={styles.logoImage}
        />
      </Link>
      <Button variant="outline-light" className={styles.headerProfileMenu} onClick={onLogout}>
        Logout
      </Button>
    </nav>
  );
}
