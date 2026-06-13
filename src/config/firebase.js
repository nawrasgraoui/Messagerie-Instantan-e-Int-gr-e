/**
 * Configuration Firebase
 *
 * Avec @react-native-firebase, la config se fait automatiquement
 * via google-services.json (Android) et GoogleService-Info.plist (iOS).
 * Ce fichier centralise juste les imports pour le reste de l'app.
 */
import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

export { firestore, auth };
export default firestore;
