module.exports = (sequelize, DataTypes) => {
    const Categories = sequelize.define('Categories', {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        }
    }, 
    {
        timestamps: true
    });

    Categories.associate = (models) => {
        Categories.hasMany(models.Products, {
            foreignKey: 'category_id',
            as: 'products'
        });
    };

    return Categories;
}