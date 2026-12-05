import {
  ContactEmail,
  LegalLayout,
  LegalLink,
  LegalList,
  LegalSection,
} from './LegalLayout';
import { LEGAL_INFO } from './legal-info';

/** Déclaration d'accessibilité, sur le modèle proposé par l'État (DINUM). */
export function AccessibilityPage() {
  return (
    <LegalLayout title="Déclaration d'accessibilité">
      <LegalSection title="Engagement">
        <p>
          Oriaa s'engage à rendre son application accessible à toutes et à tous,
          y compris aux personnes en situation de handicap, dans l'esprit de
          l'article 47 de la loi n° 2005-102 du 11 février 2005 pour l'égalité
          des droits et des chances, la participation et la citoyenneté des
          personnes handicapées. Elle suit pour cela le référentiel général
          d'amélioration de l'accessibilité (RGAA), version 4.1.2.
        </p>
        <p>Cette déclaration s'applique à l'ensemble de l'application Oriaa.</p>
      </LegalSection>

      <LegalSection title="État de conformité">
        <p>
          Aucun audit de conformité au RGAA n'a encore été réalisé. Le taux de
          conformité et la liste des éventuels contenus non accessibles seront
          publiés ici après cet audit.
        </p>
      </LegalSection>

      <LegalSection title="Mesures prises pendant la conception">
        <LegalList>
          <li>
            Navigation complète au clavier, avec un lien « Aller au contenu » et
            un focus toujours visible.
          </li>
          <li>
            Après une action (enregistrement, suppression, fenêtre fermée), le
            focus est placé à un endroit logique et le résultat est annoncé aux
            lecteurs d'écran.
          </li>
          <li>
            Formulaires : chaque champ a un libellé ; l'aide et les erreurs sont
            reliées au champ, et le focus va sur la première erreur.
          </li>
          <li>
            Boutons-icônes nommés pour les lecteurs d'écran, avec une infobulle
            au survol et au focus clavier.
          </li>
          <li>
            Couleurs choisies pour un contraste suffisant ; aucune information
            n'est donnée par la couleur seule.
          </li>
          <li>
            Pages lisibles sur téléphone et en zoom, sans défilement horizontal.
          </li>
          <li>
            Planning : déplacer un rendez-vous en le glissant a une alternative
            sans glisser (le bouton « Modifier »).
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Technologies utilisées">
        <LegalList>
          <li>HTML5</li>
          <li>CSS</li>
          <li>JavaScript (React)</li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Retour d'information et contact">
        <p>
          Si vous n'arrivez pas à accéder à un contenu ou à un service, vous
          pouvez écrire à <ContactEmail /> pour être orienté vers une
          alternative accessible ou obtenir le contenu sous une autre forme.
        </p>
      </LegalSection>

      <LegalSection title="Voies de recours">
        <p>
          Si vous avez signalé un défaut d'accessibilité qui vous empêche
          d'accéder à un contenu ou à un service et que vous n'avez pas obtenu
          de réponse satisfaisante, vous pouvez saisir le Défenseur des droits :
        </p>
        <LegalList>
          <li>
            <LegalLink href="https://formulaire.defenseurdesdroits.fr/">
              écrire un message au Défenseur des droits
            </LegalLink>{' '}
            ;
          </li>
          <li>appeler le 09 69 39 00 00 ;</li>
          <li>
            envoyer un courrier, sans timbre : Défenseur des droits, Libre
            réponse 71120, 75342 Paris Cedex 07.
          </li>
        </LegalList>
      </LegalSection>

      <p className="text-sm text-muted">
        Déclaration établie par {LEGAL_INFO.editor}.
      </p>
    </LegalLayout>
  );
}
