import { Link } from 'react-router';
import {
  ContactEmail,
  HostingInfo,
  LegalLayout,
  LegalSection,
} from './LegalLayout';
import { LEGAL_INFO } from './legal-info';

/** Mentions légales : qui édite et qui héberge l'application. */
export function LegalNoticePage() {
  return (
    <LegalLayout title="Mentions légales">
      <LegalSection title="Éditrice">
        <p>
          Oriaa est une application de suivi des personnes accompagnées en
          hébergement collectif. Elle est conçue et développée par{' '}
          {LEGAL_INFO.editor}, dans le cadre de la formation Concepteur
          Développeur d'Applications (CDA) suivie chez Simplon.
        </p>
        <p>Directrice de la publication : {LEGAL_INFO.editor}.</p>
        <p>
          Contact : <ContactEmail />
        </p>
        <p>
          Ces informations sont publiées conformément à l'article 1-1 de la loi
          n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie
          numérique (LCEN).
        </p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <HostingInfo />
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Le nom Oriaa, son logo et son code sont protégés : toute reproduction
          sans l'autorisation de l'éditrice est interdite.
        </p>
      </LegalSection>

      <LegalSection title="Données personnelles et cookies">
        <p>
          La façon dont Oriaa traite les données personnelles et le seul cookie
          qu'elle utilise sont décrits dans la{' '}
          <Link
            to="/confidentialite"
            className="font-medium text-interaction underline underline-offset-2"
          >
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
