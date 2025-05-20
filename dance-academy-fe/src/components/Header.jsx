import { Link } from "react-router-dom";
import "./Header.css";

const Header = () => {
  return (
    <header className="main-header">
        
      <nav className="nav-left">
        <Link to="/">Home</Link>
        {/* <Link to="/users">Users</Link>
        <Link to="/categories">Category</Link> */}
        <Link to="/classes">Classes</Link>
        {/* <Link to="/bookings">Bookings</Link> */}
        <Link to="/login">Login</Link>
        <Link to="/login">Sign up</Link>
      </nav>


    </header>
  );
};

export default Header;
