import React from 'react';
import styles from './ProductHero.module.css';

export default function ProductHero({title, subtitle, image, alt, artwork, children}) {
  const src = `/img/heroes/${image}`;
  return (
    <div className={`fx-wrap ${styles.layout}`}>
      <div className={styles.copy}>
        <h1 className={`fx-display ${styles.title}`}>
          {title}
          <span className="fx-quiet"> {subtitle}</span>
        </h1>
        <div className={styles.details}>{children}</div>
      </div>
      {artwork ?? (
        <img
          className={styles.art}
          src={`${src}-600.webp`}
          srcSet={`${src}-600.webp 600w, ${src}-1080.webp 1080w`}
          sizes="(max-width: 760px) min(100vw - 2rem, 26rem), (max-width: 1280px) 42vw, 525px"
          width="600"
          height="480"
          alt={alt}
          fetchPriority="high"
        />
      )}
    </div>
  );
}
