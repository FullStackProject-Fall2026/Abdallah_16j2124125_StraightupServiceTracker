import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Button, Col, Container, FormGroup, /*Input,*/ Label, Row, Alert } from 'reactstrap';
import { RegistrationValidation } from '../validations/RegistrationValidation';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, resetStatus } from '../features/UserSlice';
import Header from './Header';
import PhotoPicker from './PhotoPicker';

const Registration = () => {
    const { isLoading, isError, message } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleRegister = async (values, { resetForm }) => {
        dispatch(resetStatus());
        const result = await dispatch(register(values));
        if (register.fulfilled.match(result)) {
            resetForm();
            navigate("/", { replace: true });
        }
    }

    return (
        <div className='registration-page'>
            <Header />
            <Container>
                <div className='brand-block'>
                    <h1 className='brand-title'>Straight Up Service Tracker</h1>
                    <p className='brand-tagline'>Keep every vehicle straight up serviced</p>
                </div>
                <Row className='justify-content-center'>
                    <Col xs='12' sm='10' md='6' lg='4'>
                        <div className='registration-box'>
                            <h2 className='form-title'>Sign Up</h2>
                            <Formik
                                initialValues={{ uname: '', email: '', password: '', profile: '', cpassword: '' }}
                                validationSchema={RegistrationValidation}
                                onSubmit={handleRegister}
                            >
                                <Form>
                                    {isError && (<Alert color="danger">{message}</Alert>)}
                                    <FormGroup>
                                        <Label for="uname">Name</Label>
                                        <Field id="uname" name="uname" type="text" placeholder="Your name" className="form-control" />
                                        <ErrorMessage name="uname" component="p" className='field-error' />
                                    </FormGroup>


                                    <FormGroup>
                                        <Label for="email">Email</Label>
                                        <Field id="email" name="email" type="email" placeholder="you@example.com" className="form-control" />
                                        <ErrorMessage name="email" component="p" className='field-error' />
                                    </FormGroup>


                                    <FormGroup>
                                        <Label for="password">Password</Label>
                                        <Field id="password" name="password" type="password" placeholder="Your password" className="form-control" />
                                        <ErrorMessage name="password" component="p" className='field-error' />
                                    </FormGroup>


                                    <FormGroup>
                                        <Label for="cpassword">Confirm Password</Label>
                                        <Field id="cpassword" name="cpassword" type="password" placeholder="Confirm your password" className="form-control" />
                                        <ErrorMessage name="cpassword" component="p" className='field-error' />
                                    </FormGroup>


                                    <PhotoPicker name="profile" label="Profile Picture URL (optional)" />


                                    {/* Not working yet, so it is hidden: <FormGroup check className='mb-3'>
                                        <Input type="checkbox" id="rememberdevice" />
                                        <Label check for="rememberdevice">Remember this device</Label>
                                    </FormGroup> */}


                                    <Button type='submit' className='btn-main w-100' disabled={isLoading}>
                                        {isLoading ? ("Signing up...") : ("Sign Up")}
                                    </Button>
                                </Form>
                            </Formik>
                        </div>

                        <div className='text-center mt-4 switch-text'>
                            <span>Already have an Account?</span>{" "}
                            <Link to="/" className='switch-link'>Log In</Link>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Registration;