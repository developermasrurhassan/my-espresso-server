const express = require('express');
const app = express();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const cors = require('cors');
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// const coffees = require('./data/coffees.json');

app.get('/', (req, res) => {
    res.send('Coffee server running');
});

// app.get('/coffees', (req, res) => {
//     res.send(coffees);
// });

//

console.log(process.env.DB_PASS);
console.log(process.env.DB_USER);


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@devloper-masrur.ljjckc4.mongodb.net/?appName=Devloper-Masrur`;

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
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();

        const coffeeCollection = client.db('coffeeDB').collection('coffees');
        const userCollection = client.db('coffeeDB').collection('users');

        app.get('/coffees', async (req, res) => {
            const cursor = coffeeCollection.find();
            const result = await cursor.toArray();
            res.send(result);
        })

        app.get('/coffees/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await coffeeCollection.findOne(query);
            res.send(result);
        })

        app.post('/coffees', async (req, res) => {
            const newCoffee = req.body;
            const result = await coffeeCollection.insertOne(newCoffee);
            res.send(result);
        })

        //user related api
        app.get('/users', async (req, res) => {
            const result = await userCollection.find().toArray();
            res.send(result);
        })

        app.post('/users', async (req, res) => {
            const userProfile = req.body;
            const result = await userCollection.insertOne(userProfile);
            res.send(result);
        })

        //just for update single one data
        app.patch('/users/', async (req, res) => {

            const { email, lastSignInTime } = req.body;
            const filter = { email: email };
            const updateDoc = {
                $set: { lastSignInTime: lastSignInTime }
            }
            const result = await userCollection.updateOne(filter, updateDoc);
            res.send(result);


        })

        app.delete('/users/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await userCollection.deleteOne(query);
            res.send(result);
        })



        app.put('/coffees/:id', async (req, res) => {
            const id = req.params.id;
            const updatedCoffee = req.body;
            const query = { _id: new ObjectId(id) };
            const options = { upsert: true };
            const updatedDoc = {
                $set: {
                    name: updatedCoffee.name,
                    supplier: updatedCoffee.supplier,
                    chef: updatedCoffee.chef,
                    price: updatedCoffee.price,
                    category: updatedCoffee.category,
                    details: updatedCoffee.details,
                    photo: updatedCoffee.photo
                }
            }
            const result = await coffeeCollection.updateOne(query, updatedDoc, options);
            res.send(result);
        })

        app.delete('/coffees/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await coffeeCollection.deleteOne(query);
            res.send(result);
        })

        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
    }
}
run().catch(console.dir);


app.listen(port, () => {
    console.log(`Coffee server running on port, ${port}`);
});


// espresso_mine
// cjPbzvqYlCFN7MQF