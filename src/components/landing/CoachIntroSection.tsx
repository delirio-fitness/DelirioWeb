import { coachIntro, coachOrder, coaches } from '../../content';

/**
 * The coaches, introduced rather than demonstrated.
 *
 * This section used to host a live voice and text trial run from the website.
 * That demo is retired, so the section now presents Iris and Reed as the two
 * coaches a visitor chooses between inside the app, and asks nothing of them
 * here — no coach to pick, no session to start.
 */

export function CoachIntroSection() {
  return (
    <section id="coaches-section" className="d3-coach-intro" aria-labelledby="coach-intro-title">
      <span id="coaches" className="coach-intro__anchor" aria-hidden="true" />
      <div className="coach-intro__shell">
        <div className="coach-intro__intro">
          <h2 id="coach-intro-title">{coachIntro.headline.toUpperCase()}</h2>
          <p>{coachIntro.description}</p>
        </div>

        <div className="coach-intro__choices">
          {coachOrder.map((id) => {
            const coach = coaches[id];
            return (
              <article className="coach-intro__card" key={id}>
                <span className="coach-intro__card-profile">
                  <img src={coach.avatar} alt={coach.avatarAlt} />
                  <span className="coach-intro__card-description">{coach.description}</span>
                </span>
                <span className="coach-intro__card-meta">
                  <b>{coach.name.toUpperCase()}</b>
                  <small>{coach.tagline.toUpperCase()}</small>
                </span>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
