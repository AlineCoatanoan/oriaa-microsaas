import {
  ContactEmail,
  HostingInfo,
  LegalLayout,
  LegalLink,
  LegalList,
  LegalSection,
} from './LegalLayout';

/** Politique de confidentialité : données traitées, droits, cookie. */
export function PrivacyPage() {
  return (
    <LegalLayout title="Politique de confidentialité">
      <p className="leading-relaxed">
        Cette page informe les personnes dont les données sont utilisées dans
        Oriaa, comme le prévoient les articles 12 à 14 du règlement général sur
        la protection des données (RGPD, règlement (UE) 2016/679).
      </p>

      <LegalSection title="Qui est responsable des données ?">
        <p>
          Oriaa est un outil utilisé par une structure d'hébergement et
          d'accompagnement social. Cette structure est{' '}
          <strong>responsable du traitement</strong> : c'est elle qui décide
          pourquoi et comment les données des personnes accompagnées et de son
          équipe sont utilisées, et c'est auprès d'elle que s'exercent les
          droits décrits plus bas.
        </p>
        <p>
          Oriaa fournit l'outil et agit pour le compte de la structure, en tant
          que sous-traitant au sens de l'article 28 du RGPD : elle n'utilise ces
          données pour aucun autre usage. Pour toute question sur l'outil :{' '}
          <ContactEmail />
        </p>
      </LegalSection>

      <LegalSection title="Quelles données ?">
        <p>Sur les personnes accompagnées :</p>
        <LegalList>
          <li>
            identité et coordonnées : nom, prénom, date de naissance, adresse,
            téléphone, adresse e-mail ;
          </li>
          <li>
            situation : situation familiale, nombre d'enfants, composition du
            foyer, dates d'entrée et de sortie, statut du parcours, personne
            référente ;
          </li>
          <li>
            suivi : notes, tâches, rendez-vous et documents ajoutés par l'équipe
            (pièces d'identité, justificatifs, documents administratifs…).
          </li>
        </LegalList>
        <p>Sur les membres de l'équipe :</p>
        <LegalList>
          <li>nom, prénom, adresse e-mail, fonction et rôle dans l'outil ;</li>
          <li>
            mot de passe, enregistré uniquement sous une forme chiffrée
            (empreinte), jamais en clair.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Pourquoi ?">
        <LegalList>
          <li>
            Assurer le suivi et l'accompagnement des personnes hébergées :
            dossier, notes, tâches, rendez-vous, documents.
          </li>
          <li>
            Gérer les comptes de l'équipe et sécuriser l'accès à l'application.
          </li>
        </LegalList>
        <p>
          La base légale de ces traitements est déterminée par la structure
          responsable du traitement.
        </p>
      </LegalSection>

      <LegalSection title="Qui y a accès ?">
        <p>
          Seuls les membres de l'équipe de la structure qui disposent d'un
          compte. Les données ne sont ni vendues, ni transmises à des tiers à
          des fins commerciales. Les hébergeurs (voir ci-dessous) stockent les
          données pour le compte de la structure, en tant que sous-traitants.
        </p>
      </LegalSection>

      <LegalSection title="Combien de temps ?">
        <LegalList>
          <li>
            <strong>Dossiers des personnes accompagnées</strong> : à la fin de
            l'accompagnement, le dossier est archivé (lecture seule), puis
            supprimé définitivement par un administrateur, avec ses notes,
            tâches, rendez-vous et documents. La durée est fixée par la
            structure. À titre de repère, la CNIL recommande de conserver ces
            données en base active{' '}
            <strong>
              2 ans à compter du dernier contact avec la personne suivie
            </strong>{' '}
            (
            <LegalLink href="https://www.cnil.fr/sites/cnil/files/2023-11/referentiel_durees_de_conservation_social_et_medico-social.pdf">
              référentiel de la CNIL sur les durées de conservation dans le
              secteur social et médico-social
            </LegalLink>
            , 2023).
          </li>
          <li>
            <strong>Comptes de l'équipe</strong> : au départ d'une personne, son
            compte est archivé (connexion impossible), puis supprimé par un
            administrateur. Son nom est alors effacé et remplacé par «
            Utilisateur supprimé ».
          </li>
          <li>
            <strong>Lien de réinitialisation du mot de passe</strong> : valable
            30 minutes et utilisable une seule fois.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Où sont stockées les données ?">
        <HostingInfo />
        <p>
          Les documents sont enregistrés dans la base de données de
          l'application : ils ne sont jamais accessibles par un lien public,
          seulement par une personne connectée.
        </p>
      </LegalSection>

      <LegalSection title="Sécurité">
        <LegalList>
          <li>
            Accès réservé aux comptes créés par un administrateur ; chacun ne
            voit que ce que son rôle permet.
          </li>
          <li>
            Mots de passe de 12 caractères au moins, enregistrés sous forme
            d'empreinte ; tentatives de connexion limitées.
          </li>
          <li>
            Adresse IP : gardée uniquement en mémoire, 15 minutes au plus, pour
            limiter les tentatives de connexion et de réinitialisation du mot de
            passe. Elle n'est pas enregistrée.
          </li>
          <li>
            Mot de passe oublié : le lien envoyé par e-mail est temporaire, à
            usage unique, et seule son empreinte est enregistrée.
          </li>
        </LegalList>
      </LegalSection>

      <LegalSection title="Cookie et stockage dans le navigateur">
        <p>
          Oriaa utilise <strong>un seul cookie</strong>, nommé{' '}
          <code>oriaa_token</code>. Il garde la connexion ouverte pendant 8
          heures au plus, ne peut pas être lu par les scripts de la page et
          disparaît à la déconnexion. Il ne sert ni à la publicité, ni à la
          mesure d'audience.
        </p>
        <p>
          Le planning retient aussi, dans ce navigateur seulement, si vous
          affichez ou non le week-end.
        </p>
        <p>
          Ces deux éléments sont strictement nécessaires au service :
          l'authentification et la personnalisation de l'interface font partie
          des traceurs dispensés de consentement par l'article 82 de la loi
          Informatique et Libertés (voir
          <LegalLink href="https://www.cnil.fr/fr/cookies-traceurs-que-dit-la-loi">
            CNIL : cookies et traceurs, que dit la loi ?
          </LegalLink>
          ). C'est pourquoi aucun bandeau de cookies n'est affiché.
        </p>
      </LegalSection>

      <LegalSection title="Vos droits">
        <p>
          Conformément aux articles 15 à 22 du RGPD, vous pouvez demander à
          accéder à vos données, à les faire corriger ou effacer, à en limiter
          l'utilisation ou à vous y opposer. Adressez votre demande à la
          structure qui vous accompagne ou qui vous emploie.
        </p>
        <p>
          Si vous estimez que vos droits ne sont pas respectés, vous pouvez
          adresser une réclamation à la CNIL :{' '}
          <LegalLink href="https://www.cnil.fr/fr/adresser-une-plainte">
            adresser une plainte à la CNIL
          </LegalLink>
          .
        </p>
      </LegalSection>
    </LegalLayout>
  );
}
