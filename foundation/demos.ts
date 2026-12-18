import type {Project,zones} from './catalog'
import type {SkillName} from './profile'

function concept<W extends keyof typeof zones>(
  world:W, zone:typeof zones[W][number], title:string, category:string,
  description:string, process:string, skills:SkillName[], featured=false, creativeZone?:typeof zones.stroke[number]
):Project{
  const slug='demo-'+title.toLowerCase().replaceAll(' ','-')
  return {
    id:slug,slug,title,category,description,featured,worlds:creativeZone?[world,'stroke']:[world],zones:creativeZone?[zone,creativeZone]:[zone],
    permission:'demo',status:'experimental',role:'',technologies:skills,related:[],media:[],
    seo:{title:title+' · Demonstration',description},
    study:[{heading:'Conceptual process',text:process}]
  }
}

export const demos=[
  concept('stroke','Interface','Forma','Dashboard UI/UX','A dashboard concept for comparing activity across time periods.','Sketch the overview, group related metrics and prototype a date filter.',['UI/UX','Prototyping','Figma'],true),
  concept('stroke','Identity','Monogram','Brand identity','An identity study built around a single folded letter.','Draw the mark on a grid, refine the negative space and test small sizes.',['Branding','Graphic design','Adobe Creative Suite'],true),
  concept('stroke','Composition','Chromatic','Poster collection','A poster series exploring contrast through overlapping color fields.','Set a shared grid, vary the palette and compare the visual weight of each layer.',['Graphic design','Adobe Creative Suite']),
  concept('stroke','Motion','Kinetic','Motion graphics','A motion study in which simple shapes carry a rhythm.','Block out key poses and vary the timing between them.',['Motion graphics','Adobe Creative Suite']),
  concept('stroke','Play','Momentum','Game design','A platform game concept about carrying speed across gaps.','Map a short route, prototype jumps and adjust platform spacing.',['Game design','Level design','Unity','C#']),
  concept('stroke','Experiment','Infinite Canvas','Generative visuals','A drawing surface that turns repeated gestures into patterns.','Sample pointer positions and rotate each stroke around a shared center.',['JavaScript','Prototyping']),
  concept('syntax','Render','Nexus','Interactive web application','An interactive map for exploring connected topics.','Model the links, build reusable nodes and plan keyboard navigation.',['React','JavaScript','UI/UX']),
  concept('syntax','Engine','CoreAPI','Backend and REST APIs','A resource API concept for a small catalog.','Define endpoints, sketch a database schema and outline request validation.',['Django','REST APIs','Postman','SQL']),
  concept('syntax','System','Atlas','Full-stack platform','A shared workspace concept for organizing project tasks.','Map the task flow from the React view through a Django API to storage.',['React','Django','MySQL','REST APIs'],true),
  concept('syntax','Intelligence','Neural','AI application','An AI concept for grouping related text notes.','Represent notes as vectors, compare similarity and sketch a review step.',['Python','AI','Machine learning'],true),
  concept('syntax','Simulation','Velocity','3D racing game','A racing concept built around cornering and track visibility.','Block out a circuit, tune steering and place visual cues before turns.',['Unreal Engine','C++','Level design','2D/3D assets'],true,'Play'),
  concept('syntax','Architecture','Grid','Microservices','A modular service network for routing independent tasks.','Define service boundaries, map messages and plan retry behavior.',['Go','Docker','REST APIs']),
  concept('syntax','Lab','Sandbox','Experimental software','An algorithm playground for visualizing sorting steps.','Generate a sequence and expose each comparison as a visual step.',['Python','JavaScript','Prototyping'])
]
