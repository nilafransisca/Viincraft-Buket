module.exports = (sequelize, DataTypes) => {
    const Users = sequelize.define('Users', {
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
        phone_number: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        image: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        address: {
            type: DataTypes.JSON,
            allowNull: true,
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        verification_token: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        recovery_token: {
            type: DataTypes.STRING,
            allowNull: true,
        }
    },
        {
            timestamps: true
        });

    Users.associate = (models) => {
        Users.hasMany(models.Carts, {
            foreignKey: 'user_id',
            as: 'carts'
        });

        Users.hasMany(models.Orders, {
            foreignKey: 'user_id',
            as: 'orders'
        });
    };

    return Users;
};