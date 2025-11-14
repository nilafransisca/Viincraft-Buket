module.exports = (sequelize, DataTypes) => {
    const Products = sequelize.define('Products', {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        category_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Categories',
                key: 'id'
            }
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        specification: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        image: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        price: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        is_available: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },
    },
        {
            timestamps: true
        });

    Products.associate = (models) => {
        Products.hasMany(models.Order_Items, {
            foreignKey: 'product_id',
            as: 'order_items'
        });

        Products.belongsTo(models.Categories, {
            foreignKey: 'category_id',
            as: 'category'
        });

        Products.hasMany(models.Carts, {
            foreignKey: 'product_id',
            as: 'carts'
        });
    };

    return Products
}