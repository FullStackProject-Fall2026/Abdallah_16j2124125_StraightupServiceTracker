import {NavLink, useNavigate, useLocation} from 'react-router-dom';
import { FaSearch } from "react-icons/fa";
import {useDispatch,useSelector} from 'react-redux';
import { resetStatus } from '../features/UserSlice';
import { resetVehicles } from '../features/VehicleSlice';
import { resetServices } from '../features/ServiceSlice';

const Header=()=>{
    const navigate=useNavigate();
    const location=useLocation();
    const dispatch=useDispatch();
    const user=useSelector((state)=>state.user.user);
    const email=user?.email;

    // Search filters the Garage page through ?q= in the address
    const query=location.pathname==="/home"?new URLSearchParams(location.search).get("q")||"":"";

    const handleSearch=(e)=>{
        const q=e.target.value;
        navigate(q?`/home?q=${encodeURIComponent(q)}`:"/home",{replace:location.pathname==="/home"});
    }

    const handleLogout=()=>{
        dispatch(resetStatus());
        dispatch(resetVehicles());
        dispatch(resetServices());
        navigate("/",{replace:true});
    }

    // "Garage" stays underlined on the vehicle pages too, like in the prototype
    const garageActive=["/home","/vehicle","/add-vehicle"].some((p)=>location.pathname.startsWith(p));
    const navClass=({isActive})=>isActive?"nav-text active":"nav-text";

    return(
        <header className="app-header">
            <div className="brand" onClick={()=>navigate("/home")}>
                Straight Up Service Tracker
            </div>
            {email?(
                <nav className='header-nav'>
                    <NavLink to="/home" className={garageActive?"nav-text active":"nav-text"}>Garage</NavLink>
                    <NavLink to="/log-service" className={navClass}>Log service</NavLink>
                    <NavLink to="/workshops" className={navClass}>Workshops</NavLink>
                    <NavLink to="/about" className={navClass}>About</NavLink>
                    {user.role==="admin" && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
                </nav>
            ):<div className='header-nav'/>}
            <div className='header-right'>
                {email?(
                    <>
                        <NavLink to="/profile" className="profile-avatar" title="My profile" aria-label="My profile">
                            {user.profile
                                ? <img src={user.profile} alt="" />
                                : <span>{(user.uname||"?").charAt(0).toUpperCase()}</span>}
                        </NavLink>
                        <div className='search-box'>
                            <FaSearch className='search-icon'/>
                            <input type="text" placeholder="Search vehicles or services"
                                value={query} onChange={handleSearch} aria-label="Search vehicles or services"/>
                        </div>
                        <button className='logout-btn' onClick={handleLogout}>Log out</button>
                    </>
                ):null}
            </div>
        </header>
    )
}
export default Header;
