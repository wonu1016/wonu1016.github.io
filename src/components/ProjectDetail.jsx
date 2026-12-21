import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Sbtn from './Sbtn.jsx';
import { PROJECT_DETAILS } from '../data.js';

export default function ProjectDetail({ project, onClosed }) {
  const detail = PROJECT_DETAILS[project.name];
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);

  if (!detail) return null;
  return createPortal(
    <dialog className="detail project-detail" ref={dialogRef} aria-label={`${project.name} 상세 보기`} onCancel={event => { event.preventDefault(); onClosed(); }}>
      <div className="scroller">
        <Sbtn sm className="d-close" onClick={onClosed}>닫기 ✕</Sbtn>
        <div className="d-hero simple-hero"><div className="wrap"><h2>{project.name}</h2><p>{detail.summary}</p></div></div>
        <div className="wrap d-body">
          <div className="d-meta">{detail.meta.map(([key, value]) => <div key={key}>{key}<b>{value}</b></div>)}</div>
          <div className="d-grid">
            <h6>개요</h6><p>{detail.overview}</p>
            <h6>기술 스택</h6>
            {detail.stack ? <div className="project-stack">
              {detail.stack.map(tech => (
                <details key={tech.name}>
                  <summary>
                    {tech.icon && <img src={`./images/skills/${tech.icon}.svg`} alt="" width="24" height="24" />}
                    <span>{tech.name}</span><span className="stack-toggle" aria-hidden="true" />
                  </summary>
                  <dl>
                    <dt>왜 사용했나요?</dt><dd>{tech.why}</dd>
                    <dt>어디까지 할 수 있나요?</dt><dd>{tech.experience}</dd>
                  </dl>
                </details>
              ))}
            </div> : <div className="tags detail-tags">{detail.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>}
            <h6>{detail.stack ? '내가 한 일' : '간단 정리'}</h6><ul>{detail.points.map(point => <li key={point}>{point}</li>)}</ul>
            {detail.trouble && <><h6>트러블슈팅</h6><div className="trouble">{detail.trouble.map(([title, description]) => <div key={title}><b>{title}</b><p>{description}</p></div>)}</div></>}
            {detail.note && <><h6>참고</h6><p>{detail.note}</p></>}
            {detail.links?.length ? <><h6>링크</h6><div className="btns">{detail.links.map(([text, href]) => <Sbtn key={href} href={href} target="_blank" rel="noopener noreferrer">{text}</Sbtn>)}</div></> : null}
          </div>
        </div>
      </div>
    </dialog>, document.body
  );
}
