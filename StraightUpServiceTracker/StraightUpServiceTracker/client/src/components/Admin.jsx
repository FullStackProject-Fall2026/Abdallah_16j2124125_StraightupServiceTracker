import {Alert, Button, Col, Container, Row} from 'reactstrap';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import Header from './Header';
import { API } from '../api';
import { setServiceTypes } from '../features/ServiceSlice';
import { intervalText } from '../utils/format';

const Admin=()=>{
    const me=useSelector((state)=>state.user.user);
    const serviceTypes=useSelector((state)=>state.services.serviceTypes);
    const dispatch=useDispatch();

    const [stats,setStats]=useState(null);
    const [users,setUsers]=useState([]);
    const [error,setError]=useState("");

    const [showAdd,setShowAdd]=useState(false);
    const [newType,setNewType]=useState({name:"",intervalKm:"",intervalMonths:""});
    const [editing,setEditing]=useState(false);
    const [edits,setEdits]=useState({});

    // The server checks this header to make sure the user is an admin
    const config={headers:{"x-user-email":me.email}};
    const fail=(err,fallback)=>setError(err.response?.data?.message||fallback);

    useEffect(()=>{
        const cfg={headers:{"x-user-email":me.email}};
        Promise.all([
            axios.get(`${API}/admin/stats`,cfg),
            axios.get(`${API}/admin/users`,cfg),
            axios.get(`${API}/servicetypes`)
        ]).then(([s,u,t])=>{
            setStats(s.data);
            setUsers(u.data.users);
            dispatch(setServiceTypes(t.data.serviceTypes));
        }).catch((err)=>setError(err.response?.data?.message||"Could not load the admin dashboard"));
    },[me.email,dispatch]);

    const toggleUser=async(u)=>{
        setError("");
        try{
            const status=u.status==="Disabled"?"Active":"Disabled";
            const res=await axios.put(`${API}/admin/users/${u._id}/status`,{status},config);
            setUsers(users.map((x)=>x._id===u._id?res.data.user:x));
        }
        catch(err){ fail(err,"Could not update user"); }
    }

    const addType=async(e)=>{
        e.preventDefault();
        setError("");
        try{
            const res=await axios.post(`${API}/admin/servicetypes`,newType,config);
            dispatch(setServiceTypes([...serviceTypes,res.data.serviceType].sort((a,b)=>a.name.localeCompare(b.name))));
            setNewType({name:"",intervalKm:"",intervalMonths:""});
            setShowAdd(false);
        }
        catch(err){ fail(err,"Could not add service type"); }
    }

    const startEditing=()=>{
        setEdits(Object.fromEntries(serviceTypes.map((t)=>[t._id,{intervalKm:t.intervalKm??"",intervalMonths:t.intervalMonths??""}])));
        setEditing(true);
    }

    const saveIntervals=async()=>{
        setError("");
        try{
            const changed=serviceTypes.filter((t)=>
                String(edits[t._id].intervalKm)!==String(t.intervalKm??"") ||
                String(edits[t._id].intervalMonths)!==String(t.intervalMonths??""));
            const results=await Promise.all(changed.map((t)=>axios.put(`${API}/admin/servicetypes/${t._id}`,edits[t._id],config)));
            const updated=Object.fromEntries(results.map((r)=>[r.data.serviceType._id,r.data.serviceType]));
            dispatch(setServiceTypes(serviceTypes.map((t)=>updated[t._id]||t)));
            setEditing(false);
        }
        catch(err){ fail(err,"Could not save intervals"); }
    }

    const setEdit=(id,field,value)=>setEdits({...edits,[id]:{...edits[id],[field]:value}});

    return(
        <div className='app-shell'>
            <Header/>
            <Container className='dashboard-body'>
                <h1 className='page-title'>Admin dashboard</h1>
                <p className='page-sub mb-4'>Manage user accounts and service rules for Straight Up Service Tracker.</p>
                {error && <Alert color='danger' toggle={()=>setError("")}>{error}</Alert>}

                <Row className='g-4 mb-4'>
                    {[["Total users",stats?.users],["Vehicles registered",stats?.vehicles],["Services logged",stats?.services]].map(([label,value])=>(
                        <Col md='4' key={label}>
                            <div className='card-box'>
                                <div className='stat-label'>{label}</div>
                                <div className='stat-value'>{value===undefined?"–":value.toLocaleString()}</div>
                            </div>
                        </Col>
                    ))}
                </Row>

                <Row className='g-4'>
                    <Col lg='7'>
                        <div className='card-box'>
                            <h3 className='card-title'>Manage user accounts</h3>
                            <div className='table-responsive'>
                                <table className='history-table admin-table'>
                                    <thead><tr><th>User</th><th>Status</th><th>Action</th></tr></thead>
                                    <tbody>
                                        {users.map((u)=>(
                                            <tr key={u._id}>
                                                <td>
                                                    <div className='fw-semibold'>{u.uname}{u.role==="admin" && <span className='role-tag'>Admin</span>}</div>
                                                    <div className='reminder-detail'>{u.email}</div>
                                                </td>
                                                <td>
                                                    <span className={u.status==="Disabled"?"status-badge off":"status-badge ok"}>{u.status||"Active"}</span>
                                                </td>
                                                <td>
                                                    {u.email!==me.email && (
                                                        <Button size='sm' className='btn-outline-main btn-small' onClick={()=>toggleUser(u)}>
                                                            {u.status==="Disabled"?"Enable":"Disable"}
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Col>
                    <Col lg='5'>
                        <div className='card-box'>
                            <h3 className='card-title'>Service types and intervals</h3>
                            <table className='history-table admin-table mb-3'>
                                <thead><tr><th>Service</th><th>Interval</th></tr></thead>
                                <tbody>
                                    {serviceTypes.map((t)=>(
                                        <tr key={t._id}>
                                            <td className='fw-semibold'>{t.name}</td>
                                            <td className='reminder-detail'>
                                                {editing?(
                                                    <div className='interval-inputs'>
                                                        <input type='number' min='0' className='form-control form-control-sm' placeholder='km'
                                                            aria-label={`${t.name} kilometres`}
                                                            value={edits[t._id].intervalKm} onChange={(e)=>setEdit(t._id,"intervalKm",e.target.value)}/>
                                                        <input type='number' min='0' className='form-control form-control-sm' placeholder='months'
                                                            aria-label={`${t.name} months`}
                                                            value={edits[t._id].intervalMonths} onChange={(e)=>setEdit(t._id,"intervalMonths",e.target.value)}/>
                                                    </div>
                                                ):intervalText(t)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {showAdd && (
                                <form onSubmit={addType} className='remind-box mb-3'>
                                    <label htmlFor='typeName' className='field-label'>Service name</label>
                                    <input id='typeName' className='form-control mb-2' value={newType.name}
                                        onChange={(e)=>setNewType({...newType,name:e.target.value})} placeholder='e.g. Coolant flush'/>
                                    <div className='interval-inputs mb-2'>
                                        <input type='number' min='0' className='form-control' placeholder='Every … km' aria-label='Interval in km'
                                            value={newType.intervalKm} onChange={(e)=>setNewType({...newType,intervalKm:e.target.value})}/>
                                        <input type='number' min='0' className='form-control' placeholder='Every … months' aria-label='Interval in months'
                                            value={newType.intervalMonths} onChange={(e)=>setNewType({...newType,intervalMonths:e.target.value})}/>
                                    </div>
                                    <div className='d-flex gap-2'>
                                        <Button type='submit' className='btn-main'>Save</Button>
                                        <Button type='button' className='btn-outline-main px-3' onClick={()=>setShowAdd(false)}>Cancel</Button>
                                    </div>
                                </form>
                            )}

                            {editing?(
                                <div className='d-flex gap-2'>
                                    <Button className='btn-main w-50' onClick={saveIntervals}>Save intervals</Button>
                                    <Button className='btn-outline-main w-50' onClick={()=>setEditing(false)}>Cancel</Button>
                                </div>
                            ):(
                                <>
                                    {!showAdd && <Button className='btn-main w-100 mb-2' onClick={()=>setShowAdd(true)}>Add service type</Button>}
                                    <Button className='btn-outline-main w-100' onClick={startEditing}>Edit intervals</Button>
                                </>
                            )}
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default Admin;
