import {Alert, Button, Col, Container, Row} from 'reactstrap';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import Header from './Header';
import useGarageData from '../hooks/useGarageData';
import { deleteVehicle } from '../features/VehicleSlice';
import { deleteService, fetchSchedule } from '../features/ServiceSlice';
import { STATUS_CLASS, dueLabel, formatDate, formatKm, formatCost, intervalText } from '../utils/format';

const VehicleDetails=()=>{
    const {id}=useParams();
    const {email,vehicles,services,serviceTypes,schedule:allItems,vehiclesLoading}=useGarageData();
    const navigate=useNavigate();
    const dispatch=useDispatch();
    const [filter,setFilter]=useState("All services");
    const [error,setError]=useState("");
    const [deletingId,setDeletingId]=useState(null);

    const handleDelete=async(s)=>{
        if(!window.confirm(`Delete "${s.serviceType}" from ${formatDate(s.date)}? This can't be undone.`)) return;
        setError("");
        setDeletingId(s._id);
        try{
            await dispatch(deleteService({id:s._id,ownerEmail:email})).unwrap();
            dispatch(fetchSchedule(email));
        }
        catch(err){
            setError(err);
        }
        setDeletingId(null);
    }

    const handleDeleteVehicle=async()=>{
        if(!window.confirm(`Delete "${vehicle.name}" and all its service history? This can't be undone.`)) return;
        setError("");
        try{
            await dispatch(deleteVehicle({id,ownerEmail:email})).unwrap();
            navigate("/home",{replace:true});
        }
        catch(err){
            setError(err);
        }
    }

    const vehicle=vehicles.find((v)=>v._id===id);

    if(!vehicle){
        return(
            <div className='app-shell'>
                <Header/>
                <Container className='dashboard-body'>
                    <Link to="/home" className='back-link'>Back to Garage</Link>
                    <p className='page-sub'>{vehiclesLoading?"Loading vehicle...":"Vehicle not found."}</p>
                </Container>
            </div>
        )
    }

    const history=services
        .filter((s)=>s.vehicleId===vehicle._id)
        .sort((a,b)=>new Date(b.date)-new Date(a.date));
    const typesInHistory=[...new Set(history.map((s)=>s.serviceType))].sort();
    // Go back to "All services" if the last service of the chosen type was deleted
    const activeFilter=typesInHistory.includes(filter)?filter:"All services";
    const shownHistory=activeFilter==="All services"?history:history.filter((s)=>s.serviceType===activeFilter);
    const schedule=allItems.filter((i)=>i.vehicleId===vehicle._id);

    return(
        <div className='app-shell'>
            <Header/>
            <Container className='dashboard-body'>
                <Link to="/home" className='back-link'>Back to Garage</Link>
                <div className='page-head'>
                    <div>
                        <h1 className='page-title'>{vehicle.name}</h1>
                        <p className='page-sub'>
                            Plate {vehicle.plate}{vehicle.fuelType?`, ${vehicle.fuelType}`:""}, {formatKm(vehicle.mileage)}
                        </p>
                    </div>
                    <div className='d-flex flex-wrap gap-2'>
                        <Button className='btn-outline-main px-4' onClick={()=>navigate(`/edit-vehicle/${vehicle._id}`)}>Edit</Button>
                        <Button className='btn-outline-main px-4' onClick={handleDeleteVehicle}>Delete</Button>
                        <Button className='btn-main' onClick={()=>navigate(`/log-service?vehicle=${vehicle._id}`)}>Log a service</Button>
                    </div>
                </div>
                <Row className='g-4'>
                    <Col lg='8'>
                        <div className='card-box'>
                            <div className='card-head'>
                                <h3 className='card-title mb-0'>Service history</h3>
                                <label className='filter-label'>
                                    Show
                                    <select className='form-select' value={activeFilter} onChange={(e)=>setFilter(e.target.value)}>
                                        <option>All services</option>
                                        {typesInHistory.map((t)=><option key={t}>{t}</option>)}
                                    </select>
                                </label>
                            </div>
                            {error && <Alert color='danger'>{error}</Alert>}
                            {shownHistory.length===0?(
                                <p className='page-sub py-3 mb-0'>
                                    No services logged yet. <Link to={`/log-service?vehicle=${vehicle._id}`} className='switch-link'>Log the first one</Link>
                                </p>
                            ):(
                                <div className='table-responsive'>
                                    <table className='history-table'>
                                        <thead>
                                            <tr><th>Date</th><th>Service</th><th>Mileage</th><th>Cost</th><th>Done at</th><th><span className='visually-hidden'>Actions</span></th></tr>
                                        </thead>
                                        <tbody>
                                            {shownHistory.map((s)=>(
                                                <tr key={s._id} title={s.notes||undefined}>
                                                    <td>{formatDate(s.date)}</td>
                                                    <td className='fw-semibold'>{s.serviceType}</td>
                                                    <td>{formatKm(s.mileage)}</td>
                                                    <td>{formatCost(s.cost)}</td>
                                                    <td>{s.doneAt}</td>
                                                    <td>
                                                        <div className='d-flex gap-2'>
                                                            <Button className='btn-outline-main btn-small' onClick={()=>navigate(`/edit-service/${s._id}`)}>Edit</Button>
                                                            <Button className='btn-outline-main btn-small' disabled={deletingId===s._id} onClick={()=>handleDelete(s)}>Delete</Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </Col>
                    <Col lg='4'>
                        <div className='card-box mb-4'>
                            <h3 className='card-title'>Service schedule</h3>
                            {schedule.length===0 && (
                                <p className='reminder-detail mb-0'>
                                    {vehicle.scheduleEnabled===false
                                        ?"No schedule for this vehicle. Turn on reminders when you log a service."
                                        :"Nothing scheduled yet."}
                                </p>
                            )}
                            {schedule.map((item)=>{
                                const type=serviceTypes.find((t)=>t.name===item.service);
                                return(
                                    <div className='reminder-row' key={item.service}>
                                        <div>
                                            <div className='reminder-service'>{item.service}</div>
                                            <div className='reminder-detail'>
                                                {type?`Every ${intervalText(type)}`:"Reminder set"}
                                            </div>
                                        </div>
                                        <span className={STATUS_CLASS[item.status]} title={item.status}>{dueLabel(item)}</span>
                                    </div>
                                )
                            })}
                        </div>
                        <Button className='btn-outline-main w-100' onClick={()=>navigate("/workshops")}>Find a workshop near me</Button>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default VehicleDetails;
