import Link from "next/link";

export function PrivacyPolicyContent() {
  return (
    <>
      <h2>Introduction</h2>
      <p>
        Chez SO&apos;MAYA, nous accordons une grande importance à la protection de vos données personnelles. Cette
        politique explique quelles informations nous collectons lorsque vous visitez maison-somaya.com, créez un compte
        ou passez commande, comment nous les utilisons et quels sont vos droits. Elle s&apos;inscrit dans le cadre de la
        loi ivoirienne n°2013-450 relative à la protection des données à caractère personnel.
      </p>

      <h2>Responsable du traitement</h2>
      <p>
        SO&apos;MAYA, boutique de mode et d&apos;accessoires située à Angré Château, Abidjan, Côte d&apos;Ivoire, est
        responsable du traitement de vos données. Vous pouvez nous joindre par WhatsApp au +225 05 08 90 56 66 ou par
        téléphone au +225 07 78 78 42 68.
      </p>

      <h2>Données collectées</h2>
      <ul>
        <li>
          <strong>Identité et contact :</strong> prénom, nom, numéro de téléphone WhatsApp, adresse e-mail.
        </li>
        <li>
          <strong>Livraison :</strong> commune, adresse, instructions de livraison.
        </li>
        <li>
          <strong>Commandes :</strong> articles commandés, montants, mode de livraison et de paiement, historique
          d&apos;achats, points fidélité.
        </li>
        <li>
          <strong>Compte client :</strong> mot de passe conservé uniquement sous forme chiffrée, date de dernière
          connexion. Lorsque vous demandez un nouveau mot de passe, un code temporaire vous est envoyé sur WhatsApp et
          n&apos;est jamais stocké en clair.
        </li>
        <li>
          <strong>Navigation :</strong> pages consultées, produits vus, ajouts au panier, type d&apos;appareil et
          navigateur, adresse IP.
        </li>
      </ul>

      <h2>Utilisation des données</h2>
      <ul>
        <li>Traiter, confirmer et livrer vos commandes.</li>
        <li>Vous contacter sur WhatsApp ou par téléphone au sujet d&apos;une commande ou de votre compte.</li>
        <li>Gérer votre espace client, vos commandes passées et votre programme fidélité.</li>
        <li>Mesurer l&apos;audience de la boutique et l&apos;efficacité de nos campagnes publicitaires.</li>
        <li>Vous informer de nos nouveautés, uniquement si vous l&apos;avez accepté.</li>
      </ul>

      <h2>Cookies et mesure publicitaire</h2>
      <p>Notre site utilise deux types de cookies :</p>
      <ul>
        <li>
          <strong>Cookies nécessaires :</strong> ils mémorisent votre panier, vos favoris, votre session client et le
          fait que vous avez pris connaissance de ce bandeau. Ils ne servent à rien d&apos;autre.
        </li>
        <li>
          <strong>Cookies de mesure Meta :</strong> nous utilisons le pixel Meta (Facebook et Instagram) pour savoir
          quelles pages sont consultées, quels produits sont ajoutés au panier et quelles commandes sont passées après
          une publicité. Ces informations nous aident à améliorer nos campagnes. Meta Platforms peut les associer à
          votre compte Facebook ou Instagram selon vos propres réglages publicitaires.
        </li>
      </ul>
      <p>
        Lorsqu&apos;une commande est validée, nous transmettons également à Meta, depuis notre serveur, le montant et
        les articles de la commande ainsi que votre e-mail et votre numéro de téléphone sous forme hachée (illisible)
        afin de mesurer les conversions de façon fiable. Meta ne reçoit jamais vos données en clair.
      </p>
      <p>
        Vous pouvez refuser ces cookies en les bloquant dans les réglages de votre navigateur, ou limiter leur usage
        publicitaire depuis vos{" "}
        <a href="https://www.facebook.com/adpreferences" target="_blank" rel="noopener noreferrer">
          préférences publicitaires Meta
        </a>
        . La boutique reste entièrement utilisable sans ces cookies.
      </p>

      <h2>Partage des données</h2>
      <p>Nous ne vendons jamais vos données. Elles ne sont partagées qu&apos;avec :</p>
      <ul>
        <li>nos livreurs, pour acheminer vos commandes ;</li>
        <li>Meta Platforms, pour la mesure publicitaire décrite ci-dessus ;</li>
        <li>
          nos prestataires techniques qui hébergent le site et ses données : Vercel (hébergement), Neon (base de
          données) et Cloudinary (photos des produits), dont les serveurs sont situés aux États-Unis ;
        </li>
        <li>les autorités compétentes, si la loi l&apos;exige.</li>
      </ul>

      <h2>Durée de conservation</h2>
      <ul>
        <li>Données de compte : tant que votre compte est actif, puis trois ans après votre dernière connexion.</li>
        <li>Commandes et factures : dix ans, conformément aux obligations comptables.</li>
        <li>Codes de réinitialisation de mot de passe : quinze à trente minutes, puis suppression.</li>
        <li>Données de mesure publicitaire : selon la politique de conservation de Meta, au plus deux ans.</li>
      </ul>

      <h2>Sécurité</h2>
      <p>
        Les échanges avec le site sont chiffrés (HTTPS), les mots de passe sont stockés sous forme hachée et
        l&apos;accès à l&apos;administration est réservé à l&apos;équipe SO&apos;MAYA. Les tentatives de connexion et de
        réinitialisation sont limitées pour éviter les abus.
      </p>

      <h2>Vos droits</h2>
      <p>Vous disposez des droits suivants sur vos données :</p>
      <ul>
        <li>
          <strong>Accès :</strong> obtenir une copie des données que nous détenons sur vous.
        </li>
        <li>
          <strong>Rectification :</strong> corriger vos informations, directement depuis{" "}
          <Link href="/compte/informations">votre espace client</Link> ou en nous écrivant.
        </li>
        <li>
          <strong>Effacement :</strong> demander la suppression de votre compte et de vos données, hors obligations
          légales de conservation.
        </li>
        <li>
          <strong>Opposition :</strong> refuser l&apos;usage de vos données à des fins de mesure publicitaire ou de
          communication commerciale.
        </li>
      </ul>
      <p>
        Pour exercer ces droits, écrivez-nous sur WhatsApp au +225 05 08 90 56 66. Nous répondons sous trente jours.
        Vous pouvez également saisir l&apos;Autorité de Régulation des Télécommunications de Côte d&apos;Ivoire (ARTCI),
        chargée de la protection des données personnelles.
      </p>

      <h2>Modifications</h2>
      <p>
        Cette politique peut évoluer, notamment si nous ajoutons de nouveaux services. La date de dernière mise à jour
        figure en haut de la page.
      </p>

      <h2>Contact</h2>
      <ul>
        <li>WhatsApp : +225 05 08 90 56 66</li>
        <li>Téléphone : +225 07 78 78 42 68</li>
        <li>Adresse : Angré Château, Abidjan, Côte d&apos;Ivoire</li>
      </ul>
    </>
  );
}
