import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const Schema = new mongoose.Schema({
  firstname: {
    type: String,
    required: [true, 'First name is required.'], // Le champ est obligatoire
    minlength: [2, 'First name must be at least 2 characters long.'], // Longueur minimale
    maxlength: [50, 'First name cannot exceed 50 characters.'] // Longueur maximale
  },

  lastname: String,

  email: {
    type: String,
    required: [true, 'Email is required.'],
    unique: true,
    lowercase: true,
    // Valide le format de l'email avec une expression régulière (regex)
    match: [/\S+@\S+\.\S+/, 'Please use a valid email address.']
  },

  password: {
    type: String,
    required: [true, 'Password is required.'],
    minlength: [6, 'Password must be at least 6 characters long.']
  },

  avatar: String,
  age: Number,
  city: String,
  postalCode: Number
}, {
  collection: 'users',
  minimize: false,
  versionKey: false
}).set('toJSON', {
  transform: (doc, ret) => {
    const retUpdated = ret;
    retUpdated.id = ret._id;

    delete retUpdated._id;

    return retUpdated;
  }
});

// ... (votre définition de Schema est ici)

// Hook qui s'exécute avant de sauvegarder ('save') le document
Schema.pre('save', async function hashPassword(next) {
  // 'this' fait référence au document utilisateur qui va être sauvegardé
  const user = this;

  // On ne hache le mot de passe que s'il a été modifié (ou s'il est nouveau)
  if (!user.isModified('password')) {
    return next();
  }

  try {
    // Génère un "sel" et hache le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(user.password, salt);

    // Remplace le mot de passe en clair par le mot de passe haché
    user.password = hash;
    return next();
  } catch (error) {
    return next(error);
  }
});

export default Schema;
