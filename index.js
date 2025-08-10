require('dotenv').config();
const express = require('express');
var cors = require('cors');
var jwt = require('jsonwebtoken');
import admin from "./firebase.js"

const app = express();
const port = process.env.PORT || 3000;

// {
//     "type": "service_account",
//     "project_id": "assignment-11-5e369",
//     "private_key_id": "46cb7dcf7ee714f5c2ca74654dbe0eb4bbb1e7cc",
//     "private_key": "-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC2HxusnCPJqbH/\n0gWk3AT7rKsYP+ThVloweob9GJKU5AUV7rUO5VD3weeUR8B7BgmeNZSR6n4grXR/\n6zb57LmKdzGDOE+e5CR6UgDMjg6NERafzTUncRJTGS6X7P49i1dCdCHyqCGIutjt\ncQ2XlptNlCKeaMHtf/uKfCwnjbIrZKXePt6ecTHTgJpzGwAf5ze2Vve5yf+Fcsvt\nMoFY435IdbLy/P2/sjIQtpEyA4DEBN41THlJZauK386c8wQ/qAwtxkak3l0SWshb\nMSZezVtCjeWNFp/PEP5AYrxF0vU76FB0kI0X/B+UHSQbkH6F7SpYceZQgcXSMM/S\n+I9ki9XlAgMBAAECggEAJEezLCIYsQI4nuU4UZyw82/0z4pe7pLUuaaXAJFmFfoM\nl09ryzFcfVan6u6WRguwW8+BrsW/ZYQYWqlBVO1XEuHmv6S2m8kICUQPu7Aq7ugy\nERiAl8BbLamtEf/Yr+rzsZ3P63aZ45KRR0/HrOSIQJ6bfOISi9z8f5x38VM1ZJY8\nqBDzPm+TNfWr75SSvxxhbPmjGYsoNwLEQWKonS871963Ckd8CVHskoXO7q+BWCz8\njuob5cgtTUbxyV+/rjeYdHxdhMi1b9SlbSUDEUCvuqtSlanz258/RRSKHBr77tIf\n66VCfyITDgbMx1fDVw1baLqOcRJaaJwSQbLQGpJV0QKBgQDhJRBb17QdVoaJAYUY\nOvwAY97QTvhjjqxZO0pYeEb60sHKLHLXihGEyeweK5KUPct0lWglouUiToeqRD5A\n6cDjO20PHog733b4f6zvguy2NOF3Rdn6b28rKCfmbk/UMZdY2bYhi8i+kYysqivn\nAIfeOKVCrhDDEKLKXBYJSq5FqQKBgQDPFJ/QImwQcrlNkYmf28JU2wM3dp49TNj0\nDMPVs2gg7K/Diffc6picK0hEzEsFGaKbrW2ow33vsQe8VhZxMiGop+XwGPcNluRg\nJEF4577cB2hYQhG98REnjWAT/40W6A8WYBKqIW41+hsm9Ogue0ESPOs3KEOqkTDI\n/HeQFYX73QKBgAXOSN+1bkWbZ5i820vGqZzw9lv0zV7z3OnoJ4CkiWAKc0jdYJDC\nVLVR567XfM4p0cdN2wOtca8yyzjOzbQq0viJHcTYCrdQiebalAERJT2Fm5LR0E8u\n9HTucij1C0XziW2XH6U5z5Fqe3AwazVnxBks6MYRawk8spX5TfArZtcRAoGBALRI\nYFnzneEz/99oNUjXKfh2M/a1bk4v+TF/a39BEgaYCO1T0FakZviPNfuvYCCwkMC3\n3CBxEdL7bKCq0h76ZhNPGQBOu8c49to8tkNsft1QFafA3XFfzm+AxYSjl1G59mik\ne5tiP3D+rWTdEsZkx+H450693ys//Bj+s5jdJCiBAoGBAM886ExuEjLcmtB+ikeX\nhtrmAjtTyi8F5x8E3jJJMDhhsZs1l1PFhCaRZLC1UmO2PmyNche7kSm1v3LjKtLQ\naQ0X3/LE7JmlEStCeXP9b2ptZf2zAz/h6OkJ4+Yg9FvzEcxk947rD4287KX36De/\nJcxVf+yROcaf/Ae5pLEx/DB/\n-----END PRIVATE KEY-----\n",
//     "client_email": "firebase-adminsdk-fbsvc@assignment-11-5e369.iam.gserviceaccount.com",
//     "client_id": "116808897705523834159",
//     "auth_uri": "https://accounts.google.com/o/oauth2/auth",
//     "token_uri": "https://oauth2.googleapis.com/token",
//     "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
//     "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40assignment-11-5e369.iam.gserviceaccount.com",
//     "universe_domain": "googleapis.com"
//   }


// middleware
app.use(cors({
    origin: ['http://localhost:5173', 'https://assignment-11-5e369.web.app'],
    credentials: true
}));
app.use(express.json());



admin.initializeApp({
    credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    }),
});


const verifyFirebaseToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).send({ message: 'unauthorized access' })
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = await admin.auth().verifyIdToken(token);
        req.decoded = decoded;
        next();
    }
    catch (error) {
        return res.status(401).send({ message: 'unauthorized access' })
    }

}

// user: course_admin
// pass: hJ5WXs9IKWW50HE2

app.get('/', (req, res) => {
    res.send('pha course server is running');
})


const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.shcxnwl.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {

        const courseCollection = client.db("course_db").collection("courses");
        const enrolledCourseCollection = client.db("course_db").collection("enrolled_courses");
        const newsLetterCollection = client.db("course_db").collection("news_letter");
        const contactUsCollection = client.db("course_db").collection("contact_us");



        // courses api endpoint
        app.get('/courses', async (req, res) => {
            try {
                const latest = req.query.latest;
                const page = parseInt(req.query.page) || 1;
                const limit = parseInt(req.query.limit) || 8;
                const skip = (page - 1) * limit;

                if (latest === 'true') {
                    const latestCourses = await courseCollection.find()
                        .sort({ createdAt: -1 })
                        .limit(limit)
                        .toArray();
                    return res.send({
                        courses: latestCourses,
                        total: latestCourses.length,
                        page,
                        limit
                    });
                }

                // For paginated results
                const allCourses = await courseCollection.find()
                    .skip(skip)
                    .limit(limit)
                    .toArray();

                const totalCourses = await courseCollection.countDocuments();

                res.send({
                    courses: allCourses,
                    total: totalCourses,
                    page,
                    limit,
                    totalPages: Math.ceil(totalCourses / limit)
                });
            } catch (error) {
                console.error(error);
                res.status(500).send({ error: 'Server error' });
            }
        });

        app.get('/courses/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await courseCollection.findOne(query);

            res.send(result);
        })

        app.get('/user-courses', verifyFirebaseToken, async (req, res) => {
            const email = req.query.email;

            if (req.decoded.email !== email) {
                return res.status(403).send({ message: 'forbidden access' });
            }

            const query = { email: email };
            const result = await courseCollection.find(query).toArray();

            for (const course of result) {
                const enrolledCourseId = course._id;
                const enrolledQuery = { enrolledCourseId: enrolledCourseId.toString() };
                const enrollmentCount = await enrolledCourseCollection.countDocuments(enrolledQuery);
                course.enrollmentCount = enrollmentCount;
            }

            res.send(result);
        })

        app.post('/courses', async (req, res) => {
            const course = req.body;
            const result = await courseCollection.insertOne(course);
            res.send(result);
        })

        app.put('/courses/:id', async (req, res) => {
            const id = req.params.id;
            const filter = { _id: new ObjectId(id) };
            const courseInfo = req.body;
            const updateDoc = {
                $set: courseInfo
            }
            const result = await courseCollection.updateOne(filter, updateDoc);
            res.send(result)
        })
        app.delete('/courses/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await courseCollection.deleteOne(query);
            res.send(result)
        })





        // enrolled courses

        app.get('/enrolled-courses/popular', async (req, res) => {
            const result = await enrolledCourseCollection.find().sort({ enrollmentCount: 1 }).toArray();

            for (const enrolledCourse of result) {
                const enrolledCourseId = enrolledCourse.enrolledCourseId;
                const courseQuery = { _id: new ObjectId(enrolledCourseId) };
                const course = await courseCollection.findOne(courseQuery);
                enrolledCourse.image = course.image;
                enrolledCourse.title = course.title;
                enrolledCourse.createdAt = course.createdAt;
                enrolledCourse.duration = course.duration;
                enrolledCourse.description = course.description;
            }

            res.send(result);
        })

        app.get('/enrolled-courses', verifyFirebaseToken, async (req, res) => {
            const enrolledEmail = req.query.email;

            if (req.decoded.email !== enrolledEmail) {
                return res.status(403).send({ message: 'forbidden access' });
            }

            const query = { enrolledEmail: enrolledEmail };
            // console.log(query);
            const result = await enrolledCourseCollection.find(query).toArray();


            for (const enrolledCourse of result) {
                const enrolledCourseId = enrolledCourse.enrolledCourseId;
                const courseQuery = { _id: new ObjectId(enrolledCourseId) };
                const course = await courseCollection.findOne(courseQuery);
                enrolledCourse.image = course.image;
                enrolledCourse.title = course.title;
                enrolledCourse.createdAt = course.createdAt;
                enrolledCourse.duration = course.duration;
                enrolledCourse.description = course.description;
            }


            res.send(result);
        })

        app.post('/enrolled-courses', async (req, res) => {
            const courseInfo = req.body;
            const { enrolledCourseId, enrolledEmail, enrollmentCount } = courseInfo;

            const alreadyEnrolled = await enrolledCourseCollection.findOne({ enrolledCourseId, enrolledEmail })

            if (alreadyEnrolled) {
                return res.status(400).send({ message: "Already enrolled" });
            }

            const userCourses = await enrolledCourseCollection.find({ enrolledEmail }).toArray();
            if (userCourses.length >= 3) {
                return res.status(400).send({ message: "You can't enroll more than 3 courses" });
            }

            const result = await enrolledCourseCollection.insertOne(courseInfo);
            res.send(result);
        })

        app.delete('/enrolled-courses', async (req, res) => {
            const { enrolledCourseId, enrolledEmail } = req.body;
            const result = await enrolledCourseCollection.deleteOne({ enrolledCourseId, enrolledEmail });
            res.send(result);
        })

        // Subscribe to newsletter
        app.post('/subscribe', async (req, res) => {
            try {
                const { email } = req.body;

                if (!email) {
                    return res.status(400).json({ error: 'Email is required' });
                }

                // Simple email validation
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    return res.status(400).json({ error: 'Invalid email format' });
                }


                // Check if email already exists
                const existingSubscriber = await newsLetterCollection.findOne({ email });
                if (existingSubscriber) {
                    return res.status(409).json({ error: 'Email already subscribed' });
                }

                // Insert new subscriber
                const result = await newsLetterCollection.insertOne({
                    email,
                    subscribedAt: new Date(),
                    active: true
                });

                res.status(201).json({
                    message: 'Subscription successful',
                    id: result.insertedId
                });
            } catch (error) {
                console.error('Subscription error:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
        });

        // Submit contact form new
        app.post('/contact-submit', async (req, res) => {
            try {
                const { name, email, phone, message } = req.body;

                // Validation
                if (!name || !email || !phone || !message) {
                    return res.status(400).json({ error: 'All fields are required' });
                }

                // Email validation
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    return res.status(400).json({ error: 'Invalid email format' });
                }


                // Insert contact submission
                const result = await contactUsCollection.insertOne({
                    name,
                    email,
                    phone,
                    message,
                    submittedAt: new Date(),
                    status: 'new'
                });

                res.status(201).json({
                    message: 'Contact form submitted successfully',
                    id: result.insertedId
                });
            } catch (error) {
                console.error('Contact submission error:', error);
                res.status(500).json({ error: 'Internal server error' });
            }
        });



        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();
        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);





app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})