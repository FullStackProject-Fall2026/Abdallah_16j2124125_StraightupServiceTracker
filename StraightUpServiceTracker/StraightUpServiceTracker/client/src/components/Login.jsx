import {Alert, Button, Col, Container, FormGroup, /*Input,*/ Label, Row/*, Spinner*/} from 'reactstrap';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import { LoginValidation } from '../validations/LoginValidation';
import { login,resetStatus } from '../features/UserSlice';
import { useSelector,useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import Header from './Header';

const Login =()=>{

    const {isLoading,isError,message}=useSelector((state)=>state.user);
    const dispatch=useDispatch();
    const navigate=useNavigate();

    const handleLogin=async(values,{resetForm})=>{
        dispatch(resetStatus());
        const result=await dispatch(login(values));
        if(login.fulfilled.match(result)){
            resetForm();
            // Admins start on the Admin dashboard, everyone else on the Garage
            navigate(result.payload.user?.role==="admin"?"/admin":"/home",{replace:true});
        }
    }

    return(
        <div className='login-page'>
            <Header/>
            <Container>
                <div className='brand-block'>
                    <h1 className='brand-title'>Straight Up Service Tracker</h1>
                    <p className='brand-tagline'>Keep every vehicle straight up serviced</p>
                </div>

                <Row className='justify-content-center'>
                    <Col xs="12" sm="10" md="6" lg="4">
                        <div className='login-box'>
                            <h2 className='form-title'>Log in</h2>
                            
                            <Formik
                                initialValues={{email:'',password:''}}
                                validationSchema={LoginValidation}
                                onSubmit={handleLogin}>

                                {({isSubmitting})=>(
                                   <Form>
                                    {isError && (<Alert color="danger">{message}</Alert>)}
                                    
                                    <FormGroup>
                                        <Label for="email">Email</Label>
                                        <Field id="email" name="email" type="email" placeholder="you@example.com" className='form-control'/>
                                        <ErrorMessage name="email" component="p" className='field-error'/>
                                    </FormGroup>


                                    <FormGroup>
                                        <Label for="password">Password</Label>
                                        <Field id="password" name="password" type="password" placeholder="Your password" className='form-control'/>
                                        <ErrorMessage name="password" component="p" className='field-error'/>
                                    </FormGroup>


                                    {/* Not working yet, so it is hidden: <FormGroup check className='mb-3'>
                                        <Input type="checkbox" id="rememberme"/>
                                        <Label check for="rememberme">Keep me logged in</Label>
                                    </FormGroup> */}
                                    
                                    
                                    <Button type="submit" className='btn-main w-100' disabled={isLoading}>
                                        {isLoading?("Logging in..."):("Log in")}
                                    </Button>
                                </Form>
                                )}

                            </Formik>
                        </div>
                      
                        <div className='text-center mt-4 switch-text'>
                            <span>New here?</span>{" "}
                            <Link to="/register" className='switch-link'>Create an account</Link>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default Login;
