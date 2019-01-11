var bodyParser = require('body-parser')

const hostname = 'localhost';
const port = 3000;
const MongoClient = require('mongodb').MongoClient;
const url = 'mongodb://countmycigarette:hahaha@54.39.144.195:27017/admin';
const dbName = 'countmycigarette';

const express = require('express')
const app = express()

app.use(bodyParser.urlencoded({ extended: true })); // to support JSON-encoded bodies

app.use(express.static('images'))
app.use(express.static('launcher_files'))
app.get('/', (req, res) => res.sendFile(__dirname + '/launcher.html'))

//curl http://192.99.54.132:3000/sync/5555
app.get('/sync/:id', function (req, res) {
    var id = req.params.id;
    var query = { user_id: id };
    MongoClient.connect(url, { useNewUrlParser: true }, function (err, client) {
        // MongoClient.connect(url, {}, function (err, client) {
        const dbo = client.db(dbName);
        dbo.collection("cigarette").find(query).toArray(function (err, result) {
            if (err) throw err;
            client.close();
            res.send(result);
        });
    });
})

//curl http://192.99.54.132:3000/sync/5555 -H "Content-Type: application/json" -d '[{"time":"7777","stamp":"3333105"}]'
app.post('/sync/:id', function (req, res) {
    req.body = JSON.parse(req.body.PostData);

    var id = req.params.id;
    var entries = [];

    if (req.body[0].length > 0) {

        MongoClient.connect(url, { useNewUrlParser: true }, function (err, client) {
            const dbo = client.db(dbName);
            var query = { user_id: id };
            dbo.collection("cigarette").find(query).toArray(function (err, result) {
                if (err) throw err;
                req.body[0].forEach(e => {
                    var test = true;
                    result.forEach(element => {
                        if (e.timestamp == element.timestamp) {
                            test = false;
                        }
                    });
                    if (test) {
                        entries.push({
                            user_id: id,
                            time: e.time,
                            timestamp: e.timestamp
                        });
                    }
                });
                if (entries.length > 0) {
                    dbo.collection("cigarette").insertMany(entries, function (err, res) {
                        if (err) throw err;
                        console.log("Number of documents inserted: " + res.insertedCount);
                        client.close();
                    });
                } else {

                }
                res.send(entries);
            });
        });
    } else {
        res.send('No entry');
    }
});

app.listen(3000, () => console.log(`Server running at http://${hostname}:${port}/`))
