module.exports = (sequelize, DataTypes) => {
    const Payments = sequelize.define('Payments', {
        uuid: {
            type: DataTypes.UUID,
            defaultValue: DataTypes.UUIDV4, // Otomatis generate UUIDv4
            primaryKey: true
        },
        order_id: {
            type: DataTypes.STRING,
            allowNull: false,
            references: {
                model: 'Orders',
                key: 'uuid'
            }
        },
        amount: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        proof_image: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        admin_id: {
            type: DataTypes.UUID,
            allowNull: true,
            references: {
                model: 'Admins',
                key: 'uuid'
            }
        },
    },
    {
        timestamps: true
    });

    Payments.associate = (models) => {
        Payments.belongsTo(models.Orders, { 
            foreignKey: 'order_id',
            as: 'order' 
        });

        Payments.belongsTo(models.Admins, { 
            foreignKey: 'admin_id',
            as: 'admin' 
        });
    }

    return Payments;
}