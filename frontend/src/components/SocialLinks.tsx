export function SocialLinks() {
  return (
    <div className="flex gap-1">
      <a
        className="social-link"
        href="https://github.com/OscarV123?tab=overview"
        aria-label="GitHub de Oscar"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src={`${import.meta.env.BASE_URL}assets/github_icon.svg`} alt="" />
      </a>
      <a
        className="social-link"
        href="https://www.linkedin.com/in/oscar-valderrama-bautista"
        aria-label="LinkedIn de Oscar"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src={`${import.meta.env.BASE_URL}assets/linkedin_icon.svg`} alt="" />
      </a>
      <a
        className="social-link"
        href="https://www.youtube.com/@FishyMIDI"
        aria-label="YouTube FishyMIDI"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src={`${import.meta.env.BASE_URL}assets/youtube_icon.svg`} alt="" />
      </a>
    </div>
  )
}
