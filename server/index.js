const express = require('express');
const app = express();
require('dotenv').config();
const cors = require('cors');

const db = require('./models');

app.use(cors());
app.use(express.json());

// Routers
const usersRouter = require('./routes/Users');
const productsRouter = require('./routes/Products');
const cartsRouter = require('./routes/Carts');
const ordersRouter = require('./routes/Orders');
const orderItemsRouter = require('./routes/Order_Items');
const paymentsRouter = require('./routes/Payments');
const categoriesRouter = require('./routes/Categories');
const adminsRouter = require('./routes/Admins');
const uploadImagesRouter = require('./routes/UploadImages');
const addressRouter = require('./routes/AddressAPI');

app.use('/users', usersRouter);
app.use('/products', productsRouter);
app.use('/carts', cartsRouter);
app.use('/orders', ordersRouter);
app.use('/order-items', orderItemsRouter);
app.use('/payments', paymentsRouter);
app.use('/categories', categoriesRouter);
app.use('/admins', adminsRouter);
app.use('/upload-images', uploadImagesRouter);
app.use('/address-api', addressRouter);

// Static files
app.use('/assets/images/products', express.static('uploads/products'));
app.use('/assets/images/users', express.static('uploads/users'));
app.use('/assets/images/payments', express.static('uploads/payments'));

db.sequelize.sync().then(() => {
    app.listen(3001, () => {
        console.log('Server is running on port 3001');
    });
}).catch((err) => {
    console.log('Failed to sync db: ' + err.message);
});

