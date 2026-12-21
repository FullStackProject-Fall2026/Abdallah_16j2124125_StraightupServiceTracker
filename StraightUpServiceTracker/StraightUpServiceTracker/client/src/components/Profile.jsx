import { Formik, Form, Field, ErrorMessage } from 'formik';
import { Button, Col, Container, FormGroup, Label, Row, Alert } from 'reactstrap';
import { ProfileValidation } from '../validations/ProfileValidation';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { updateProfile, resetProfileStatus } from '../features/UserSlice';
import { useEffect } from 'react';
import Header from './Header';
import PhotoPicker from './PhotoPicker';

const Profile = () => {
    const { user, isLoading, isError, message } = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    //clear old errors when the page opens
    useEffect(() => {
        dispatch(resetProfileStatus());
    }, [dispatch]);

    const handleUpdate = async (values) => {
        dispatch(resetProfileStatus());
        const result = await dispatch(updateProfile({ ...values, email: user.email }));
        if (updateProfile.fulfilled.match(result)) {
            alert("Profile updated successfully");
            navigate("/");
        }
    }

    return (
        <div className='registration-page'>
            <Header />
            <Container>
                <div className='brand-block'>
                    <h1 className='brand-title'>My Profile</h1>
                    <p className='brand-tagline'>Update your name, picture or password</p>
                </div>
                <Row className='justify-content-center'>
                    <Col xs='12' sm='10' md='6' lg='4'>
                        <div className='registration-box'>
                            <Formik
                                initialValues={{ uname: user.uname || '', password: '', cpassword: '', profile: user.profile || '' }}
                                validationSchema={ProfileValidation}
                                onSubmit={handleUpdate}
                            >
                                {({ values }) => (
                                    <Form>
                                        {isError && (<Alert color="danger">{message}</Alert>)}

                                        <div className='text-center mb-3'>
                                            {values.profile
                                                ? <img key={values.profile} src={values.profile} alt="Profile" width="120" height="120"
                                                    style={{ borderRadius: '50%', objectFit: 'cover' }} />
                                                : <div className='d-inline-flex align-items-center justify-content-center'
                                                    style={{ width: 120, height: 120, borderRadius: '50%', background: '#E2E8F0', fontSize: 44, fontWeight: 700 }}>
                                                    {(user.uname || '?').charAt(0).toUpperCase()}
                                                </div>}
                                        </div>

                                        <PhotoPicker name="profile" label="Profile Picture URL" preview={false} />

                                        <FormGroup>
                                            <Label for="email">Email</Label>
                                            <input id="email" type="email" className="form-control" value={user.email} disabled />
                                        </FormGroup>

                                        <FormGroup>
                                            <Label for="uname">Name</Label>
                                            <Field id="uname" name="uname" type="text" placeholder="Your name" className="form-control" />
                                            <ErrorMessage name="uname" component="p" className='field-error' />
                                        </FormGroup>

                                        <FormGroup>
                                            <Label for="password">New Password</Label>
                                            <Field id="password" name="password" type="password" autoComplete="new-password"
                                                placeholder="Leave empty to keep current" className="form-control" />
                                            <ErrorMessage name="password" component="p" className='field-error' />
                                        </FormGroup>

                                        <FormGroup>
                                            <Label for="cpassword">Confirm Password</Label>
                                            <Field id="cpassword" name="cpassword" type="password" autoComplete="new-password"
                                                placeholder="Confirm your new password" className="form-control" />
                                            <ErrorMessage name="cpassword" component="p" className='field-error' />
                                        </FormGroup>

                                        <Button type='submit' className='btn-main w-100' disabled={isLoading}>
                                            {isLoading ? "Updating..." : "Update"}
                                        </Button>
                                    </Form>
                                )}
                            </Formik>
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Profile;