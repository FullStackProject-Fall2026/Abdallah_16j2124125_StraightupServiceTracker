import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import Login from './components/Login'
import Home from './components/Home'
import Registration from './components/Registration'
import AddVehicle from './components/addVehicle'
import VehicleDetails from './components/VehicleDetails'
import LogService from './components/LogService'
import Workshops from './components/Workshops'
import About from './components/About'
import Admin from './components/Admin'
import Profile from './components/Profile'
import Notice from './components/Notice'
import Payment from './components/Payment';
import { ViewTransition } from 'react'
import {BrowserRouter, Routes, Route, Navigate, useLocation} from 'react-router-dom'
import { useSelector } from 'react-redux'

// Fades from one screen to the next whenever the path changes
const Pages=({children})=>{
  const {pathname}=useLocation();
  return (
    <ViewTransition key={pathname}>
      <div>{children}</div>
    </ViewTransition>
  );
}

function App() {
  const user=useSelector((state)=>state.user.user);
  const email=user?.email;

  // Only logged-in users can open these pages
  const loggedIn=(page)=>email?page:<Navigate to="/" replace/>;

  return (
    <BrowserRouter>
      <Notice/>
      <Pages>
      <Routes>
        <Route path="/" element={email?<Navigate to={user.role==="admin"?"/admin":"/home"} replace/>:<Login/>}/>
        <Route path="/register" element={<Registration/>}/>
        <Route path="/home" element={loggedIn(<Home/>)}/>
        <Route path="/add-vehicle" element={loggedIn(<AddVehicle/>)}/>
        <Route path="/edit-vehicle/:id" element={loggedIn(<AddVehicle/>)}/>
        <Route path="/vehicle/:id" element={loggedIn(<VehicleDetails/>)}/>
        <Route path="/log-service" element={loggedIn(<LogService/>)}/>
        <Route path="/edit-service/:id" element={loggedIn(<LogService/>)}/>
        <Route path="/workshops" element={loggedIn(<Workshops/>)}/>
        <Route path="/about" element={loggedIn(<About/>)}/>
        <Route path="/profile" element={loggedIn(<Profile/>)}/>
        <Route path="/admin" element={user?.role==="admin"?<Admin/>:<Navigate to={email?"/home":"/"} replace/>}/>
        <Route path="*" element={<Navigate to={email?"/home":"/"} replace/>}/>
        <Route path="/payment" element={<Payment />} />
      </Routes>
      </Pages>
    </BrowserRouter>
  )
}
export default App
