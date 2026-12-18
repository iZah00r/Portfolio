import type {Zone} from './catalog'

export const processes:Record<Zone,string[]> = {
  Interface:['Sketch the overview and identify the main comparison.','Group related metrics into reusable interface layers.','Prototype the date control and compare two periods.'],
  Identity:['Choose a grid for the folded letter.','Align the diagonals and refine the negative space.','Check the silhouette at small sizes.'],
  Composition:['Set a common grid for the poster series.','Overlap contrasting color fields.','Compare the balance across variations.'],
  Motion:['Block out the key poses.','Space the intermediate shapes along a curve.','Adjust timing to change the rhythm.'],
  Play:['Map the route and mark gaps.','Prototype jump height and momentum.','Adjust platform spacing for a continuous run.'],
  Experiment:['Sample points along a pointer gesture.','Rotate the stroke around a shared center.','Repeat the transform to build the pattern.'],
  Render:['Pass topic names and links into the interface.','Map each topic to a reusable node component.','Render connected topics with keyboard navigation.'],
  Engine:['Request a catalog item by its identifier.','Validate the identifier and look up the item.','Return the matching record as JSON.'],
  System:['Collect a task edit in the React workspace.','Validate the edit through the Django API.','Store the updated task in MySQL.'],
  Intelligence:['Encode each note as a vector.','Compare vectors to estimate similarity.','Present suggested groups for human review.'],
  Simulation:['Read the vehicle position and steering input.','Update speed and turning through the corner.','Render the track with the next steering cue.'],
  Architecture:['Submit a task from a client.','Route the message by task type.','Process it in a dedicated service with a retry plan.'],
  Lab:['Start with an unordered sequence.','Compare adjacent values and swap them when needed.','Display the changed order after each step.']
}

export const palettes={
  Interface:['#6548f5','#18181b','#f8f7f4'],
  Identity:['#6548f5','#f8f7f4'],
  Composition:['#6548f5','#ff5436','#f5cd47'],
  Motion:['#6548f5','#f8f7f4'],
  Play:['#6548f5','#ff5436','#f8f7f4'],
  Experiment:['#6548f5','#f8f7f4']
}
