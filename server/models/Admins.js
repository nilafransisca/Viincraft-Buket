module.exports = (sequelize, DataTypes) => {
    const Admins = sequelize.define('Admins', {
        uuid: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4, // Otomatis generate UUIDv4
            primaryKey: true
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        image: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        }
    },
    {
        timestamps: true
    });

    Admins.associate = (models) => {
        Admins.hasMany(models.Payments, {
            foreignKey: 'admin_id',
            as: 'payments'
        });
    };

    return Admins;
}