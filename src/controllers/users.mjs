import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import UserModel from '../models/user.mjs';

const Users = class Users {
  constructor(app, connect) {
    this.app = app;
    this.UserModel = connect.model('User', UserModel);

    this.run();
  }

  deleteById() {
    this.app.delete('/user/:id', (req, res) => {
      try {
        this.UserModel.findByIdAndDelete(req.params.id).then((user) => {
          res.status(200).json(user || {});
        }).catch(() => {
          res.status(500).json({
            code: 500,
            message: 'Internal Server error'
          });
        });
      } catch (err) {
        console.error(`[ERROR] users/:id -> ${err}`);

        res.status(400).json({
          code: 400,
          message: 'Bad request'
        });
      }
    });
  }

  showById() {
    this.app.get('/user/:id', (req, res) => {
      try {
        this.UserModel.findById(req.params.id).then((user) => {
          res.status(200).json(user || {});
        }).catch(() => {
          res.status(500).json({
            code: 500,
            message: 'Internal Server error'
          });
        });
      } catch (err) {
        console.error(`[ERROR] users/:id -> ${err}`);

        res.status(400).json({
          code: 400,
          message: 'Bad request'
        });
      }
    });
  }

  // Dans src/controllers/users.mjs

  create() {
    this.app.post('/user', async (req, res) => {
      try {
        const userModel = new this.UserModel(req.body);
        const user = await userModel.save();
        return res.status(201).json(user);
      } catch (err) {
        if (err.name === 'ValidationError') {
          const errors = {};
          // On itère sur les clés de l'objet d'erreurs de manière sécurisée
          Object.keys(err.errors).forEach((field) => {
            errors[field] = err.errors[field].message;
          });

          console.error('[VALIDATION ERROR] user/create ->', errors);
          return res.status(400).json({
            message: 'Data validation failed',
            errors
          });
        }

        console.error(`[ERROR] user/create -> ${err}`);
        return res.status(500).json({
          message: 'An unexpected error occurred'
        });
      }
    });
  }

  /**
   * @description Récupère et renvoie la liste de tous les utilisateurs.
   * @route GET /users
   */
  showAll() {
    // Définit une route qui écoute les requêtes GET sur l'URL '/users'
    this.app.get('/users', async (req, res) => {
      try {
        // Utilise la méthode Mongoose .find({}) pour trouver tous les documents dans la collection.
        // L'objet vide {} signifie qu'il n'y a aucun filtre, donc on récupère tout.
        const users = await this.UserModel.find({});
        // Si la requête réussit, renvoie un statut 200 (OK) et la liste au format JSON.
        return res.status(200).json(users);
      } catch (err) {
        // Si une erreur se produit pendant l'accès à la base de données...
        console.error(`[ERROR] /users -> ${err}`); // ...on l'affiche dans la console du serveur.
        // ...et on renvoie un statut 500 (Internal Server Error) au client.
        return res.status(500).json({
          code: 500,
          message: 'Internal Server Error'
        });
      }
    });
  }

  /**
   * @description Met à jour un utilisateur spécifique à partir de son ID.
   * @route PUT /user/:id
   */
  /**
   * @description Met à jour un utilisateur, en s'assurant de hacher le mot de passe si besoin.
   * @route PUT /user/:id
   */
  updateById() {
    this.app.put('/user/:id', async (req, res) => {
      try {
        // 1. On trouve d'abord l'utilisateur par son ID.
        const user = await this.UserModel.findById(req.params.id);

        if (!user) {
          return res.status(404).json({
            code: 404,
            message: 'User not found'
          });
        }

        // 2. On met à jour les champs de l'utilisateur avec les données reçues.
        // Object.assign fusionne les nouvelles données (req.body) dans l'objet user.
        Object.assign(user, req.body);

        // 3. On sauvegarde l'utilisateur. C'est cette étape qui va déclencher le hook pre('save')
        // pour hacher le mot de passe s'il a été modifié.
        const updatedUser = await user.save();

        return res.status(200).json(updatedUser);
      } catch (err) {
        console.error(`[ERROR] user/update/:id -> ${err}`);
        return res.status(400).json({
          code: 400,
          message: 'Bad Request: Could not update user'
        });
      }
    });
  }

  login() {
    this.app.post('/login', async (req, res) => {
      try {
        // 1. Récupérer l'email et le mot de passe du corps de la requête
        const { email, password } = req.body;

        // 2. Trouver l'utilisateur dans la base de données
        const user = await this.UserModel.findOne({ email });
        if (!user) {
          return res.status(401).json({ message: 'Authentication failed. User not found.' });
        }

        // 3. Vérifier le mot de passe avec bcrypt (code décommenté et fonctionnel)
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(401).json({ message: 'Authentication failed. Wrong password.' });
        }

        // 4. Créer le Payload du token
        const payload = {
          userId: user.id,
          email: user.email
        };

        // 5. Signer le token avec une clé secrète
        const secretKey = process.env.JWT_SECRET; // On utilise la variable d'environnement
        const token = jwt.sign(payload, secretKey, { expiresIn: '1h' });

        // 6. Envoyer le token au client
        return res.status(200).json({
          message: 'Logged in successfully!',
          token // Utilisation de la syntaxe "object shorthand"
        });
      } catch (err) {
        console.error(`[ERROR] login -> ${err}`);
        return res.status(500).json({ message: 'Server error' });
      }
    });
  }

  run() {
    this.create();
    this.showById();
    this.deleteById();
    this.updateById();
    this.showAll();
    this.login();
  }
};

export default Users;
