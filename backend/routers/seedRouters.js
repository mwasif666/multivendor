import express from 'express';
import Product from '../models/productModel.js';
import data from '../data.js';
import User from '../models/userModel.js';

const seedRouter = express.Router();

seedRouter.get('/', async (req, res) => {
    await Product.deleteMany({});
    await User.deleteMany({});
    const createdUsers = await User.insertMany(data.users);
    const sellerUsers = createdUsers.filter(user => user.isSeller);
    if (sellerUsers.length === 0) {
        res.status(500).send({ message: 'No seller users found in data.js' });
        return;
    }
    const productsWithSellers = data.products.map((product, index) => ({
        ...product,
        seller: sellerUsers[index % sellerUsers.length]._id,
    }));
    const createdProducts = await Product.insertMany(productsWithSellers);
    res.send({ createdProducts, createdUsers });
});

export default seedRouter;