export const CBRStatSkillPointsCounter = {
    ID: 'cyberpunk-red-statskill-points-counters'
};

Hooks.once('init', () => {
    game.settings.register(CBRStatSkillPointsCounter.ID, "StatOffset", {
        name: "Stat Offset",
        scope: "world",
        default: 0, type: Number,
        config: true,
        
    });
    game.settings.register(CBRStatSkillPointsCounter.ID, "SkillOffset", {
        name: "Skill Offset",
        scope: "world",
        default: 0, type: Number,
        config: true,
        
    });
    game.settings.register(CBRStatSkillPointsCounter.ID, "Subtractive", {
        name: "Subtractive",
        scope: "world",
        default: true, type: Boolean,
        config: true,
        
    });
    game.settings.register(CBRStatSkillPointsCounter.ID, "StatMax_default", {
        name: "Stat Max default",
        scope: "world",
        default: 62, type: Number,
        config: true,
    });
    game.settings.register(CBRStatSkillPointsCounter.ID, "SkillMax_default", {
        name: "Skill Max default",
        scope: "world",
        default: 86, type: Number,
        config: true,
       
    });
});



function getTotalSkillPoints(actor) {
	let total = 0;
	if (actor && actor.itemTypes.skill)
		actor.itemTypes.skill.forEach((skill) => {
			if (skill.system.level) {
				if(skill.system.difficulty === "difficult")
					total += actor.getSkillLevel(skill.name) * 2;
				else
					total += actor.getSkillLevel(skill.name);
			}
		});
 	return total - game.settings.get(CBRStatSkillPointsCounter.ID, "SkillOffset");// 26 is skill points that are already invested in 13 skills (althetics etc.): (13 * 2);
}

function getTotalStatPoints(actor) {
	let total = 0;
	if (actor && actor.system.stats) {
		Object.keys(actor.system.stats).forEach((stat) => {
			if (actor.system.stats[stat].value) {
				if (actor.system.stats[stat]['max']) total += actor.system.stats[stat]['max'];
				else total += actor.system.stats[stat].value;
			}
		});
	}
	return total - game.settings.get(CBRStatSkillPointsCounter.ID, "StatOffset");
}

function renderCounters(app, html, data) {
    const actor = app.actor ?? data?.actor;
    if (actor?.type !== 'character') return;

    // ApplicationV1 supplies jQuery, while ApplicationV2 supplies an HTMLElement.
    const root = html?.jquery ? html[0] : html;
    const woundState = root?.querySelector?.('.actor-details-wound-state');
    if (!woundState) return;
    
    let counters = '<div class="skill-points-total text-center" style="width: 100%; display: flex; flex-direction: column; align-items: center; text-align: center;">';
	
	let maxStat = game.settings.get(CBRStatSkillPointsCounter.ID, "StatMax_default");
	let maxSkill = game.settings.get(CBRStatSkillPointsCounter.ID, "SkillMax_default");

	let totalStat = getTotalStatPoints(actor);
	let totalSkill = getTotalSkillPoints(actor);
	if(maxStat != null && maxSkill != null)
	{
		if(game.settings.get(CBRStatSkillPointsCounter.ID, "Subtractive"))
		{
			counters += '<span class="text-semi">STAT: ' + (maxStat  - totalStat ) + '</span>';
			counters += '<span class="text-semi">SKILL: ' + (maxSkill - totalSkill) + '</span>';
		}
		else
		{
			counters += '<span class="text-semi">STAT: ' + totalStat + '/' + maxStat + '</span>';
			counters += '<span class="text-semi">SKILL: ' + totalSkill + '/' + maxSkill + '</span>';
		}
	}
	else
	{
		counters += '<span class="text-semi">STAT: ' + totalStat + '</span>';
		counters += '<span class="text-semi">SKILL: ' + totalSkill + '</span>';
	}
	counters += '</div>';

	woundState.innerHTML = counters;
}

Hooks.on('renderActorSheet', renderCounters);
Hooks.on('renderActorSheetV2', renderCounters);
