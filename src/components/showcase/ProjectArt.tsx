import { AudioLines, BookOpen, Boxes, Clapperboard, Database, Dice5, GraduationCap, Library, MessagesSquare, PencilRuler, ScanSearch, ShieldCheck, ShoppingBag, Wrench } from 'lucide-react';
import { ProjectVolume } from '../../data/projectsData';

const editions: Record<string,[typeof BookOpen,string,string]> = {
  'api-guard':[ShieldCheck,'#113f34','#edbc62'],
  'eval-chatbot-ui':[AudioLines,'#352d59','#efaa76'],
  'campus-cart':[ShoppingBag,'#98472d','#ffce86'],
  'knowledge-hub':[Library,'#153f54','#9cdbcd'],
  'virtual-classroom':[GraduationCap,'#26465c','#ecc277'],
  'movies-watch':[Clapperboard,'#722e37','#ffaf85'],
  pokedex:[ScanSearch,'#31534a','#ffd680'],
  'dice-master':[Dice5,'#8c3f33','#f2c584'],
  agency:[PencilRuler,'#504574','#eabc93'],
  chaton:[MessagesSquare,'#40355e','#c4b6ee'],
  'tools-station':[Wrench,'#896028','#ffe9a0'],
  'advanced-rag-chatbot':[Database,'#24464f','#b2e7ce'],
  'automl-platform':[Boxes,'#1c3864','#e2c088'],
};

export function ProjectArt({project,preview=false}:{project:ProjectVolume;preview?:boolean}) {
  const [Icon,ink,gold]=editions[project.id] ?? [BookOpen,'#234637','#ffcd78'];
  if(preview && project.image) return <img className="journal-shot" src={project.image} alt={project.title+' interface'} draggable="false"/>;
  return <span className="edition-art" style={{background:ink,color:gold}} aria-hidden="true">
    <svg viewBox="0 0 380 200" fill="none" stroke="currentColor" strokeWidth=".8">
      {Array.from({length:19},(_,i)=><ellipse key={i} cx="190" cy="100" rx={169-2*i} ry={47+i*.9}
        transform={'rotate('+((i-9)*(project.seed%2?3.8:2.6))+' 190 100)'} opacity={.34+i*.021}/>)}
      <circle cx="190" cy="100" r="62" fill={ink}/>
      <circle cx="190" cy="100" r="56" fill={gold}/>
      <path d="M42 34v22m-11-11h22m285 98v22m-11-11h22M340 37v10m-5-5h10M40 147v10m-5-5h10"/>
    </svg>
    <Icon strokeWidth={1.35} color={ink}/>
  </span>;
}
