module.exports = (sequelize, DataTypes) => {
    const Order_Items = sequelize.define('Order_Items', {
        order_id: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: 'Orders',
                key: 'uuid'
            }
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Products',
                key: 'id'
            }
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        },
        sub_price: {
            type: DataTypes.INTEGER,
            allowNull: false,
        }
    }, 
    {
        timestamps: false
    });

    Order_Items.associate = (models) => {
        Order_Items.belongsTo(models.Orders, { 
            foreignKey: 'order_id',
            as: 'order' 
        });

        Order_Items.belongsTo(models.Products, { 
            foreignKey: 'product_id',
            as: 'product' 
        });
    };

    return Order_Items;
}