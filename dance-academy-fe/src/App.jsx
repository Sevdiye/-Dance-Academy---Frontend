import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Categories from "./pages/Categories";
import Login from "./pages/Login";
import Account from "./pages/Account";
import "./App.css";
import { AuthProvider } from './context/AuthContext';

function Home() {
  return (
    <div className="home-container">
      <h2 className="welcome-msg">Welcome to the Dance Academy 🎵</h2>
      
      <div className="memberships">
        <div className="membership-card">
          <h3>Basic</h3>
          <p>1 class per week</p>
          <p>30/month</p>
        </div>
        <div className="membership-card">
          <h3>Standard</h3>
          <p>3 classes per week + 1 specialty class</p>
          <p>60/month</p>
        </div>
        <div className="membership-card">
          <h3>Premium</h3>
          <p>Unlimited classes + special events</p>
          <p>90/month</p>
        </div>
      </div>
    </div>
  );
}


function App() {
  return (
    <AuthProvider>
    <Router>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/categories" element={<Categories />} />
           <Route path="/login" element={<Login />} />
           <Route path="/account" element={<Account />} /> 
        </Routes>
      </main>
    </Router>
    </AuthProvider>
  );
}

export default App;
