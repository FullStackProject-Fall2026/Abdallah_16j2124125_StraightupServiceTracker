import {Button, Col, Container, Row} from 'reactstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from './Header';
import useGarageData from '../hooks/useGarageData';
import { STATUS_CLASS, dueText, formatKm } from '../utils/format';

const Home=()=>{
    const {vehicles,services,schedule:allItems,vehiclesLoading}=useGarageData();
    const navigate=useNavigate();
    const [searchParams]=useSearchParams();
    const q=(searchParams.get("q")||"").trim().toLowerCase();

    // Each vehicle with its upcoming services (the server sends them most urgent first)
    const garage=vehicles.map((v)=>({vehicle:v,schedule:allItems.filter((i)=>i.vehicleId===v._id)}));

    // Search matches the vehicle name, plate, or any service logged/scheduled for it
    const matches=({vehicle,schedule})=>{
        if(!q) return true;
        const logged=services.filter((s)=>s.vehicleId===vehicle._id).map((s)=>s.serviceType);
        return [vehicle.name,vehicle.plate,...logged,...schedule.map((i)=>i.service)]
            .some((text)=>String(text||"").toLowerCase().includes(q));
    }
    const shown=garage.filter(matches);

    const reminders=allItems
        .map((i)=>({...i,vehicle:vehicles.find((v)=>v._id===i.vehicleId)}))
        .filter((i)=>i.vehicle && [i.service,i.vehicle.name,i.vehicle.plate].some((text)=>text.toLowerCase().includes(q)))
        .slice(0,5);

    const overdueCount=allItems.filter((i)=>i.status==="Overdue").length;
    const subtitle=`${vehicles.length} ${vehicles.length===1?"vehicle":"vehicles"}`
        +(overdueCount?`, ${overdueCount} overdue ${overdueCount===1?"service":"services"}`:"");

    return(
        <div className='app-shell'>
            <Header/>
            <Container className='dashboard-body'>
                <div className='page-head'>
                    <div>
                        <h1 className='page-title'>Garage</h1>
                        <p className='page-sub'>{q?`Showing results for "${searchParams.get("q")}"`:subtitle}</p>
                    </div>
                    <Button className='btn-main' onClick={()=>navigate("/add-vehicle")}>Add vehicle</Button>
                </div>
                <Row className='g-4'>
                    <Col lg='8'>
                        <Row className='g-4'>
                            {shown.map(({vehicle:v,schedule})=>{
                                const next=schedule[0];
                                return(
                                    <Col md='6' xl='4' key={v._id}>
                                        <div className='card-box vehicle-card'>
                                            {v.photoUrl
                                                ? <img src={v.photoUrl} alt={v.name} className='vehicle-photo vehicle-img'/>
                                                : <div className='vehicle-photo'>Vehicle photo</div>}
                                            <h3 className='vehicle-name'>{v.name}</h3>
                                            <p className='vehicle-plate'>Plate {v.plate}, {formatKm(v.mileage)}</p>
                                            {next?(
                                                <>
                                                    <p className='vehicle-next'>Next: {next.service}, {dueText(next)}</p>
                                                    <span className={STATUS_CLASS[next.status]}>{next.status}</span>
                                                </>
                                            ):(
                                                <p className='vehicle-next'>No services scheduled</p>
                                            )}
                                            <Button className='btn-outline-main w-100 mt-3'
                                                onClick={()=>navigate(`/vehicle/${v._id}`)}>View history</Button>
                                        </div>
                                    </Col>
                                )
                            })}
                            {q && shown.length===0 && (
                                <Col xs='12'><p className='page-sub'>No vehicles or services match your search.</p></Col>
                            )}
                            {!q && (
                                <Col md='6' xl='4'>
                                    <button type='button' className='add-vehicle-box' onClick={()=>navigate("/add-vehicle")}>
                                        {vehiclesLoading && vehicles.length===0?"Loading vehicles...":"Add a vehicle"}
                                    </button>
                                </Col>
                            )}
                        </Row>
                    </Col>
                    <Col lg='4'>
                        <div className='card-box reminders-card'>
                            <h3 className='card-title'>Upcoming reminders</h3>
                            {reminders.length===0 && (
                                <p className='reminder-detail mb-3'>
                                    {vehicles.length?"Nothing due. Log a service to set a reminder.":"Add a vehicle to see reminders here."}
                                </p>
                            )}
                            {reminders.map((r)=>(
                                <div className='reminder-row' key={r.vehicle._id+r.service}>
                                    <div>
                                        <div className='reminder-service'>{r.service}</div>
                                        <div className='reminder-detail'>{r.vehicle.name}, {dueText(r)}</div>
                                    </div>
                                    <span className={STATUS_CLASS[r.status]}>{r.status}</span>
                                </div>
                            ))}
                            <Button className='btn-main w-100 mt-2' onClick={()=>navigate("/log-service")}>Log a service</Button>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default Home;
