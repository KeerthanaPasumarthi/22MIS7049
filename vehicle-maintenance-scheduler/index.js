const axios=require("axios");
const Log=require("../logging-middleware/logger");
const TOKEN="YOUR_ACCESS_TOKEN";
const headers = {
    Authorization: `Bearer ${TOKEN}`
};
async function fetchData(){
    try{
        await Log("backend","info","service","Fetching depots");
        const depotsResponse=await axios.get(
            "http://4.224.186.213/evaluation-service/depots",
            {headers}
        );
        await Log("backend","info","service","Fetching vehicles");
        const vehiclesResponse=await axios.get(
            "http://4.224.186.213/evaluation-service/vehicles",
            {headers}
        );
        const depots=depotsResponse.data.depots;
        const vehicles=vehiclesResponse.data.vehicles;
        depots.forEach((depot)=>{
            const result=knapsack(
                vehicles,
                depot.MechanicHours
            );
            console.log("\n=======================");
            console.log(`Depot ID: ${depot.ID}`);
            console.log(`Mechanic Hours:${depot.MechanicHours}`);
            console.log(`Maximum Impact:${result.maxImpact}`);
            console.log("Selected Tasks:");
            result.selectedTasks.forEach(task=>{
                console.log(`TaskID:${task.TaskID},Duration:${task.Duration},Impact:${task.Impact}`);
            });
        });
    }catch (error){
        console.log(error.message);
        await Log(
            "backend",
            "error",
            "handler",
            error.message
        );
    }
}
function knapsack(tasks,maxHours){
    const n=tasks.length;
    const dp=Array(n+1).fill().map(()=>Array(maxHours+1).fill(0));
    for(let i=1;i<=n;i++){
        const duration=tasks[i-1].Duration;
        const impact=tasks[i-1].Impact;
        for(let w=0;w<=maxHours;w++){
            if(duration<=w){
                dp[i][w]=Math.max(
                    impact+dp[i-1][w-duration],
                    dp[i-1][w]
                );
            }else{
                dp[i][w]=dp[i-1][w];
            }
        }
    }
    let w=maxHours;
    const selectedTasks=[];
    for(let i=n;i>0;i--){
        if(dp[i][w]!==dp[i-1][w]){
            selectedTasks.push(tasks[i-1]);
            w-=tasks[i-1].Duration;
        }
    }
    return{
        maxImpact:dp[n][maxHours],
        selectedTasks
    };
}
fetchData();