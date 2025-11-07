const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express = require('express');
const app = express();
const path = require('path');
const methodOverride = require('method-override');

app.use(methodOverride('_method')); //to user method override
app.use(express.urlencoded({extended:true}));//to parse the data send through form submition


//views engine
app.set('view engine', 'ejs');
app.set("views", path.join(__dirname, "/views")); //setting the ejs path


// Create the connection to database
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  database: 'delta_app',
  password : 'admin',
});

//function to get random user which returns array
let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};
 
//(Home route): to show the number of user from database
app.get('/', (req, res) => {
    let query = `SELECT count(*) From user`;
    try {
       connection.query(query, (err, result) => {
        if(err){
            throw err;
        } 
        let count = result[0]["count(*)"];
        
        res.render("home.ejs", {count});
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
});

//(show route): route to show users(email, id, username)
app.get('/user', (req, res) => {
    let query = `SELECT * FROM user`;
    try {
       connection.query(query, (err, users) => {
        if(err){
            throw err;
        } 
        res.render("showusers.ejs", {users});
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
});

//Edit route: here we only get the form to edit the username(it do not edit actually)
app.get('/user/:id/edit', (req, res) => {
    let {id} = req.params;
    let query = `SELECT * FROM user WHERE id='${id}'`;
    
    try {
       connection.query(query, (err, result) => {
        if(err){
            throw err;
        } 
        let user = result[0];
        console.log(result[0]);
        res.render("edit.ejs", {user});
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
});

//Update route: we use this route to update the formed filledup data into the database and render into the browser
app.patch('/user/:id',(req, res) => {
    let {id} = req.params;
    let {password: formPass, username: newUsername} = req.body;
    let query = `SELECT * FROM user WHERE id='${id}'`;
    
    try {
       connection.query(query, (err, result) => {
        if(err){
            throw err;
        } 
        let user = result[0];
        if(formPass != user.password){
            res.send("wrong password");
        } else {
            let query2 = `UPDATE user SET username='${newUsername}' WHERE id='${id}'`;
            connection.query(query2,(err, result) => {
                if(err){
                    throw err;
                }
                res.redirect("/user");
            })
        }
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
});

//creating new form(new form path) to add user 
app.get("/user/addnewuser",(req, res) =>{
    res.render("newuser.ejs");
});

//to display the form submitted data in the browser
app.post('/user', (req, res) => {
    let {id, email, username, password} = req.body;
    
    //sql query to insert data into database
    let query = `INSERT INTO user (id, email, username, password) VALUES (?, ?, ?, ?)`;
    let data = [id, email, username, password];

    try {
       connection.query(query, data, (err, result) => {
        if(err){
            throw err;
        } 
        res.redirect("/user");
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
});

//providing delete form
 app.get('/user/:id/delete', (req, res) => {
    let {id} = req.params;
    let query = `SELECT * FROM user WHERE id='${id}'`;

    try {
       connection.query(query, (err, result) => {
        if(err){
            throw err;
        } 
        let user = result[0];
        console.log(result);
        res.render("delete.ejs", {user});
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
 });

 //Delete Route
 app.delete('/user/:id/', (req, res) => {
    let {id} = req.params;
    let {password} = req.body;
    let query = `SELECT * FROM user WHERE id='${id}'`; //query to select

    try {
       connection.query(query, (err, result) => {
        if(err){
            throw err;
        } 
        let user  = result[0];
        if(password != user.password) {
            res.send("wrong password entered!");
        } else {
            let query = `DELETE FROM user WHERE id='${id}'`; //query to delete form database
            
            connection.query(query, (err, result) => {
                if (err) {
                    throw err;
                } else {
                    console.log(result);
                    console.log("deleted");
                    res.redirect("/user");
                }
            });
        }
       });
    } catch (err) {
        console.log(err);
        res.render("some error in database");
    }
 });


app.listen (8080, ()=>{
    console.log("server is listening to port 8080");
});

