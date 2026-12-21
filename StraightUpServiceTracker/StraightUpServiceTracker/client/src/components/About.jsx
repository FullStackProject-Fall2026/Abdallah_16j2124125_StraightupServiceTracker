import {Col, Container, Row} from 'reactstrap';
import Header from './Header';

// Fill in the [bracketed] placeholders before submitting.
const DEVELOPERS=[
    {
        name:"Abdullah Al Farsi",
        studentId:"16J2124125",
        description:"Software development student",
        role:"frontend, backend, database"
    },
    {
        name:"Aasim Al Busaidi",
        studentId:"16S2092",
        description:"Software development student",
        role:"frontend, backend, database"
    }
];

const REASONS=[
    "Keep every service for every vehicle in one place, with dates, mileage and cost.",
    "Get reminders before a service is due, so nothing is missed or left too late.",
    "See your full service history when selling a car or visiting a workshop."
];

const REFERENCES=[
    "React and React Router documentation (react.dev, reactrouter.com)",
    "Redux Toolkit, Reactstrap, Formik and Yup",
    "Express, Mongoose and MongoDB Atlas",
    "Browser Geolocation API (MDN) for the Workshops page"
];

const FAQ=[
    {q:"How are service reminders worked out?",
     a:"Each service type has an interval in kilometres and/or months. The app counts from your last service of that type, or uses the next date you set when logging a service."},
    {q:"Can I track more than one vehicle?",
     a:"Yes. Add as many vehicles as you like from the Garage page, and each one keeps its own history and schedule."},
    {q:"Is my location stored?",
     a:"No. The Workshops page only uses your location in the browser to search nearby, and it is not saved."}
];

const About=()=>{
    return(
        <div className='app-shell'>
            <Header/>
            <Container className='dashboard-body'>
                <h1 className='page-title mb-4'>About the Developers</h1>
                <Row className='g-4'>
                    {DEVELOPERS.map((d)=>(
                        <Col md='6' key={d.name}>
                            <div className='card-box h-100 about-card'>
                                <h3 className='card-title mb-1'>{d.name}</h3>
                                <p className='page-sub mb-2'>Student ID: {d.studentId}</p>
                                <p className='mb-1'>{d.description}</p>
                                <p className='mb-0 fw-semibold'>{d.role}</p>
                            </div>
                        </Col>
                    ))}
                    <Col md='6'>
                        <div className='card-box h-100 about-card'>
                            <h3 className='card-title'>About Us</h3>
                            <p className='page-sub'>Straight Up Service Tracker helps car owners keep every vehicle's service history in one place, see which maintenance is due next and find workshops near them. It was built for CSSE4103 – Full Stack Web Development course at the University of Technology and Applied Sciences, Muscat, Fall 2026.</p>
                        </div>
                    </Col>
                    <Col md='6'>
                        <div className='card-box h-100 about-card'>
                            <h3 className='card-title'>Why Use Straight Up Service Tracker</h3>
                            <ul className='about-list'>
                                {REASONS.map((r)=><li key={r}>{r}</li>)}
                            </ul>
                        </div>
                    </Col>
                    <Col md='6'>
                        <div className='card-box h-100 about-card'>
                            <h3 className='card-title'>External references</h3>
                            <ul className='about-list'>
                                {REFERENCES.map((r)=><li key={r}>{r}</li>)}
                            </ul>
                        </div>
                    </Col>
                    <Col md='6'>
                        <div className='card-box h-100 about-card'>
                            <h3 className='card-title'>FAQ</h3>
                            {FAQ.map((f)=>(
                                <div key={f.q} className='mb-3'>
                                    <div className='reminder-service'>{f.q}</div>
                                    <div className='reminder-detail'>{f.a}</div>
                                </div>
                            ))}
                        </div>
                    </Col>
                </Row>
            </Container>
        </div>
    )
}
export default About;
