import {Fragment} from 'react'
import {getLanguage} from '../../locale'
import Language from '../../Language'
import Contents from '../../Contents'
import {publicMetadata} from '../../../lib/metadata.js'

export async function generateMetadata({params}) {
  return publicMetadata((await getLanguage(params)).dict,true)
}

// Brackets mark translated emphasis or link labels. Only this component supplies markup and URLs.
function rich(text,...wrap) {
  return text.split(/\[([^\]]+)\]/).map((part,i)=>i%2
    ? <Fragment key={i}>{wrap[(i-1)/2](part)}</Fragment>
    : part)
}

export default async function Research({params}) {
  const {dict,lang,research:r}=await getLanguage(params)
  return <div id="top">
    <link rel="stylesheet" href="/research.css" precedence="default" />
    <header><div className="wrap">
    <a href={dict.path()} className="brand"><img src="/mark.svg" width="36" height="36" alt=""/> Ninefold</a>
    <Language lang={lang} label={dict.ui.language}/>
    <a className="home" href={dict.path()}>{r[0]}</a>
    </div></header>
    <main className="wrap">
    <Contents label={r[1]}>
    <a href="#patterns">{r[2]}</a>
    <a href="#evidence">{r[3]}</a>
    <a href="#scores">{r[4]}</a>
    <a href="#practice">{r[5]}</a>
    <a href="#validation">{r[6]}</a>
    </Contents>
    <article>
    <span className="kicker">{r[7]}</span>
    <h1>{r[8]}</h1>
    <p className="subtitle">{rich(r[9], text=><em>{text}</em>)}</p>
    <p className="intro">{rich(r[10], text=><strong>{text}</strong>)}</p>
    <section aria-labelledby="patterns"><h2 id="patterns">{r[11]}</h2>
    <p>{r[12]}</p>
    <table className="patterns" role="table" aria-labelledby="patterns">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">{r[13]}</th><th role="columnheader" scope="col">{r[14]}</th><th role="columnheader" scope="col">{r[15]}</th></tr></thead>
    <tbody role="rowgroup">
    <tr role="row"><th scope="row" role="rowheader">{r[16]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[17]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[18]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[19]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[20]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[21]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[22]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[23]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[24]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[25]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[26]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[27]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[28]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[29]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[30]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[31]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[32]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[33]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[34]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[35]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[36]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[37]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[38]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[39]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{r[40]}</th><td role="cell"><span className="caption" aria-hidden="true">{r[14]}</span>{r[41]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[15]}</span>{r[42]}</td></tr>
    </tbody></table>
    <p>{rich(r[43], text=><a href="https://www.enneagraminstitute.com/how-the-enneagram-system-works/" rel="noopener noreferrer" target="_blank">{text}</a>, text=><a href="https://www.narrativeenneagram.org/common-enneagram-questions/" rel="noopener noreferrer" target="_blank">{text}</a>)}</p>
    <h3>{r[44]}</h3>
    <ul><li>{rich(r[45], text=><strong>{text}</strong>)}</li>
    <li>{rich(r[46], text=><strong>{text}</strong>)}</li>
    <li>{rich(r[47], text=><strong>{text}</strong>)}</li>
    </ul>
    </section>
    <section aria-labelledby="evidence"><h2 id="evidence">{r[48]}</h2>
    <p>{r[49]}</p>
    <table className="evidence" role="table" aria-labelledby="evidence">
    <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">{r[50]}</th><th role="columnheader" scope="col">{r[51]}</th><th role="columnheader" scope="col">{r[52]}</th></tr></thead>
    <tbody role="rowgroup">
    <tr role="row"><th scope="row" role="rowheader">{rich(r[53], text=><a href="https://pubmed.ncbi.nlm.nih.gov/33332604/" rel="noopener noreferrer" target="_blank">{text}</a>)}</th><td role="cell"><span className="caption" aria-hidden="true">{r[51]}</span>{r[54]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[52]}</span>{r[55]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{rich(r[56], text=><a href="https://eric.ed.gov/?id=EJ699124" rel="noopener noreferrer" target="_blank">{text}</a>)}</th><td role="cell"><span className="caption" aria-hidden="true">{r[51]}</span>{r[57]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[52]}</span>{r[58]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{rich(r[59], text=><a href="https://dergipark.org.tr/en/pub/anadoluklin/article/1104082" rel="noopener noreferrer" target="_blank">{text}</a>)}</th><td role="cell"><span className="caption" aria-hidden="true">{r[51]}</span>{r[60]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[52]}</span>{r[61]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{rich(r[62], text=><a href="https://doi.org/10.3390/bs16122391" rel="noopener noreferrer" target="_blank">{text}</a>)}</th><td role="cell"><span className="caption" aria-hidden="true">{r[51]}</span>{r[63]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[52]}</span>{r[64]}</td></tr>
    <tr role="row"><th scope="row" role="rowheader">{rich(r[65], text=><a href="https://pubmed.ncbi.nlm.nih.gov/42202750/" rel="noopener noreferrer" target="_blank">{text}</a>)}</th><td role="cell"><span className="caption" aria-hidden="true">{r[51]}</span>{r[66]}</td><td role="cell"><span className="caption" aria-hidden="true">{r[52]}</span>{r[67]}</td></tr>
    </tbody></table>
    <p>{r[68]}</p>
    </section>
    <section aria-labelledby="scores"><h2 id="scores">{r[69]}</h2>
    <p>{rich(r[70], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[71], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[72], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[73], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[74], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[75], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[76], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[77], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[78], text=><strong>{text}</strong>)}</p>
    <p>{rich(r[79], text=><strong>{text}</strong>, text=><a href="https://doi.org/10.1016/j.jrp.2015.05.004" rel="noopener noreferrer" target="_blank">{text}</a>, text=><a href="https://pubmed.ncbi.nlm.nih.gov/25565409/" rel="noopener noreferrer" target="_blank">{text}</a>)}</p>
    </section>
    <section aria-labelledby="practice"><h2 id="practice">{r[80]}</h2>
    <p>{r[81]}</p>
    </section>
    <section aria-labelledby="validation"><h2 id="validation">{r[82]}</h2>
    <p>{rich(r[83], text=><a href="https://doi.org/10.3389/fpubh.2018.00149" rel="noopener noreferrer" target="_blank">{text}</a>)}</p>
    <ol><li>{r[84]}</li>
    <li>{r[85]}</li>
    <li>{r[86]}</li>
    <li>{r[87]}</li>
    <li>{r[88]}</li>
    <li>{r[89]}</li>
    <li>{r[90]}</li>
    </ol>
    </section>
    </article>
    </main>
    <footer className="wrap"><a href={dict.path()}>{r[0]}</a><a href="#top">{r[91]}</a></footer>
  </div>
}
