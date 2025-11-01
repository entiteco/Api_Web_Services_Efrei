// src/middleware/auth.mjs
import jwt from 'jsonwebtoken';

const authenticateToken = (req, res, next) => {
  // Récupère l'en-tête 'authorization' en utilisant la notation par point.
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) {
    // Le 'return' assure que la fonction s'arrête ici.
    return res.sendStatus(401); // Unauthorized
  }

  const secretKey = process.env.JWT_SECRET || 'VOTRE_CLE_SECRETE_ULTRA_SECURE';

  // Vérifie le token.
  // On ajoute 'return' ici pour la cohérence, car tous les chemins doivent retourner une valeur.
  return jwt.verify(token, secretKey, (err, user) => {
    if (err) {
      return res.sendStatus(403); // Forbidden (token invalide)
    }

    // Si le token est valide, on stocke les infos de l'utilisateur dans la requête.
    req.user = user;
    // On appelle next() pour passer au contrôleur suivant et on le retourne.
    return next();
  });
};

export default authenticateToken;
