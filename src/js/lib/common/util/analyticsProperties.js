const countFields = ['candidate_count', 'prize_count', 'prize_amount', 'row_count', 'winner_count', 'index'];
const tutorialTypes = new Set(['Tutorial', 'RandomTutorial', 'WebsiteTitle']);
const drawErrors = new Set(['no candidate', 'not enough']);

export default function analyticsProperties(data){
    if (!data) return undefined;

    const properties = {};
    countFields.forEach((field) => {
        const value = data[field];
        if (Number.isSafeInteger(value) && value >= 0) {
            properties[field] = value;
        }
    });

    if (tutorialTypes.has(data.type)) properties.type = data.type;
    if (drawErrors.has(data.error)) properties.error = data.error;

    return Object.keys(properties).length ? properties : undefined;
}
