//use Product;
// db.ctreatereCollection('orders');
// db.orders.insertMany([
//     {
//         _id : 1,
//         name : "Pencil",
//         quantity : 25,
//         price : 10
//     },
//     {
//          _id : 2,
//         name : "Pen",
//         quantity : 15,
//         price : 25
//     },
//     {
//          _id : 3,
//         name : "Pencil",
//         quantity : 70,
//         price : 10
//     },
//     {
//          _id : 4,
//         name : "Paper",
//         quantity : 200,
//         price : 2
//     },
// ]);
// db.orders.find({});
// q1 what is the total quantity of pencil order?
// db.orders.aggregate([
//     {$match : { name : "Pencil" }},
//     {$project: { name:1, quantity:1 } },
//     {$group : { _id : "$name", total: { $sum : "$quantity" } } }

// ]);   
// q2display the total value of each and evry product ?
// db.orders.aggregate([
//     { $project: { name: 1, totalValue: { $multiply: [ "$quantity", "$price" ] } } }

// ]);
//q3 displat the list of prodct whose total price is greater than 500 ?
db.orders.aggregate([
    { $project: { name: 1, totalValue: { $multiply: [ "$quantity", "$price" ] } } },
    { $match: { totalValue: { $gt: 500 } } }
]);