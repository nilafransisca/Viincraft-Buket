module.exports = (sequelize, DataTypes) => {
    const Orders = sequelize.define('Orders', {
        uuid: {
            type: DataTypes.STRING,
            primaryKey: true
        },
        user_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'Users',
                key: 'uuid'
            }
        },
        total_price: {
            type: DataTypes.INTEGER,
            allowNull: false,  
        },
        recipient_name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        recipient_phone_number: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        shipping_address: {
            type: DataTypes.JSON,
            allowNull: false,
        },
        notes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        payment_status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        order_status: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        rejected_reason: {
            type: DataTypes.STRING,
            allowNull: true
        }
    }, 
    {
        timestamps: true
    });

    Orders.associate = (models) => {
        Orders.hasMany(models.Order_Items, {
            foreignKey: 'order_id',
            as: 'order_items'
        });
        
        Orders.hasOne(models.Payments, {
            foreignKey: 'order_id',
            as: 'payment'
        });

        Orders.belongsTo(models.Users, { 
            foreignKey: 'user_id',
            as: 'user' 
        });
    };

    return Orders;
}