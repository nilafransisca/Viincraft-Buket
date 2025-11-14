module.exports = (sequelize, DataTypes) => {
    const Carts = sequelize.define('Carts', {
        user_id: {
            type: DataTypes.UUID,
            allowNull: false,
            references: {
                model: 'Users',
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
        timestamps: true
    });

    Carts.associate = (models) => {
        Carts.belongsTo(models.Users, {
            foreignKey: 'user_id',
            as: 'user'
        });

        Carts.belongsTo(models.Products, {
            foreignKey: 'product_id',
            as: 'product'
        });
    }

    return Carts;
}