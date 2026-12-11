/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "^(Open Website|Choose Cities|Choose Specific flight|Make Payment)(-success|-failure)?$";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.963671875, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.75, 500, 1500, "https://blazedemo.com/"], "isController": false}, {"data": [0.9125, 500, 1500, "https://blazedemo.com/purchase.php"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/reserve.php-0"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/purchase.php-5"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/purchase.php-4"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/reserve.php-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/reserve.php-4"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/reserve.php-1"], "isController": false}, {"data": [0.9375, 500, 1500, "https://blazedemo.com/confirmation.php"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/reserve.php-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/reserve.php-5"], "isController": false}, {"data": [0.975, 500, 1500, "https://blazedemo.com/purchase.php-3"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/purchase.php-2"], "isController": false}, {"data": [0.975, 500, 1500, "https://blazedemo.com/purchase.php-1"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/purchase.php-0"], "isController": false}, {"data": [0.95, 500, 1500, "Choose Cities"], "isController": true}, {"data": [0.9375, 500, 1500, "Make Payment"], "isController": true}, {"data": [0.95, 500, 1500, "https://blazedemo.com/reserve.php"], "isController": false}, {"data": [0.75, 500, 1500, "Open Website"], "isController": true}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/-5"], "isController": false}, {"data": [0.975, 500, 1500, "https://blazedemo.com/-4"], "isController": false}, {"data": [0.975, 500, 1500, "https://blazedemo.com/-3"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/-2"], "isController": false}, {"data": [0.975, 500, 1500, "https://blazedemo.com/-1"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/-0"], "isController": false}, {"data": [0.9125, 500, 1500, "Choose Specific flight"], "isController": true}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/confirmation.php-5"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/confirmation.php-4"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/confirmation.php-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/confirmation.php-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://blazedemo.com/confirmation.php-1"], "isController": false}, {"data": [0.9875, 500, 1500, "https://blazedemo.com/confirmation.php-0"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1120, 0, 0.0, 162.89017857142832, 10, 1762, 69.5, 340.79999999999995, 492.50000000000045, 1211.8999999999996, 30.18786555618447, 654.4462244952966, 44.98488922131479], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://blazedemo.com/", 40, 0, 0.0, 553.025, 234, 1762, 457.5, 835.5, 1627.8499999999995, 1762.0, 1.3767941348569857, 387.2807616683303, 6.3515385674457026], "isController": false}, {"data": ["https://blazedemo.com/purchase.php", 40, 0, 0.0, 359.47499999999997, 194, 1352, 248.0, 697.6999999999998, 838.2499999999997, 1352.0, 1.42974586267291, 10.722535475569217, 7.718393680523287], "isController": false}, {"data": ["https://blazedemo.com/reserve.php-0", 40, 0, 0.0, 192.325, 122, 407, 151.0, 377.8, 395.65, 407.0, 1.4197990984275726, 10.200923756788415, 1.2145937599829626], "isController": false}, {"data": ["https://blazedemo.com/purchase.php-5", 40, 0, 0.0, 110.82499999999999, 50, 1214, 57.0, 292.8, 311.34999999999997, 1214.0, 1.4365752047119666, 0.2456487483838529, 1.2976875628501652], "isController": false}, {"data": ["https://blazedemo.com/purchase.php-4", 40, 0, 0.0, 90.19999999999999, 48, 601, 58.0, 265.8999999999997, 305.7, 601.0, 1.4368848336805806, 0.24836778863424094, 1.2979672569868526], "isController": false}, {"data": ["https://blazedemo.com/reserve.php-3", 40, 0, 0.0, 115.1, 50, 608, 61.0, 298.9, 307.75, 608.0, 1.4249073810202335, 0.24560171166999145, 1.2871477807067542], "isController": false}, {"data": ["https://blazedemo.com/reserve.php-4", 40, 0, 0.0, 95.07499999999999, 51, 305, 59.0, 295.8, 303.65, 305.0, 1.4248566238022298, 0.24684527838136286, 1.2871019306807252], "isController": false}, {"data": ["https://blazedemo.com/reserve.php-1", 40, 0, 0.0, 49.125, 10, 241, 16.0, 236.8, 240.0, 241.0, 1.426889737095566, 0.36229622230942105, 1.2610695430385617], "isController": false}, {"data": ["https://blazedemo.com/confirmation.php", 40, 0, 0.0, 332.225, 186, 1363, 237.5, 510.3, 811.7499999999998, 1363.0, 1.420706801633813, 9.360432205647308, 7.81388740898597], "isController": false}, {"data": ["https://blazedemo.com/reserve.php-2", 40, 0, 0.0, 82.5, 49, 300, 58.0, 270.0999999999997, 298.7, 300.0, 1.4247551202137134, 0.24557546749777381, 1.2842275155832592], "isController": false}, {"data": ["https://blazedemo.com/reserve.php-5", 40, 0, 0.0, 75.97500000000001, 50, 296, 57.0, 94.99999999999996, 293.7, 296.0, 1.4247551202137134, 0.243766696349065, 1.2870102404274266], "isController": false}, {"data": ["https://blazedemo.com/purchase.php-3", 40, 0, 0.0, 129.22499999999997, 52, 1222, 59.0, 298.79999999999995, 586.0499999999987, 1222.0, 1.4367816091954022, 0.24708714978448276, 1.2978740122126438], "isController": false}, {"data": ["https://blazedemo.com/purchase.php-2", 40, 0, 0.0, 120.3, 49, 1220, 59.0, 293.2, 299.84999999999997, 1220.0, 1.4366268002729592, 0.247060526882879, 1.2949282584491613], "isController": false}, {"data": ["https://blazedemo.com/purchase.php-1", 40, 0, 0.0, 65.125, 11, 547, 18.0, 236.6, 528.8499999999988, 547.0, 1.4388489208633093, 0.3653327338129496, 1.2716389388489209], "isController": false}, {"data": ["https://blazedemo.com/purchase.php-0", 40, 0, 0.0, 201.97500000000002, 128, 708, 165.5, 357.29999999999995, 419.9999999999999, 708.0, 1.4328187126123866, 9.39629638750582, 1.2942942472328687], "isController": false}, {"data": ["Choose Cities", 40, 0, 0.0, 337.5, 188, 755, 237.5, 641.0999999999997, 678.85, 755.0, 1.4416492467382687, 11.717342139407483, 7.713668186405248], "isController": true}, {"data": ["Make Payment", 40, 0, 0.0, 332.225, 186, 1363, 237.5, 510.3, 811.7499999999998, 1363.0, 1.4282143749776843, 9.409896409826114, 7.855179062377262], "isController": true}, {"data": ["https://blazedemo.com/reserve.php", 40, 0, 0.0, 337.5, 188, 755, 237.5, 641.0999999999997, 678.85, 755.0, 1.4168821508271048, 11.516041762601395, 7.581149711310261], "isController": false}, {"data": ["Open Website", 40, 0, 0.0, 553.025, 234, 1762, 457.5, 835.5, 1627.8499999999995, 1762.0, 1.3749484394335212, 386.7615828664238, 6.343023855355424], "isController": true}, {"data": ["https://blazedemo.com/-5", 40, 0, 0.0, 152.2, 54, 1375, 103.0, 294.8, 393.1499999999999, 1375.0, 1.397721713606821, 5.551439434970997, 1.0783204626458873], "isController": false}, {"data": ["https://blazedemo.com/-4", 40, 0, 0.0, 207.44999999999996, 91, 1217, 182.0, 338.8, 639.2999999999986, 1217.0, 1.3954299668585382, 172.7490515436944, 1.0738269666841096], "isController": false}, {"data": ["https://blazedemo.com/-3", 40, 0, 0.0, 173.37499999999997, 63, 588, 92.0, 437.3, 534.5999999999997, 588.0, 1.3971846728841384, 53.879479723357434, 1.0765417059624856], "isController": false}, {"data": ["https://blazedemo.com/-2", 40, 0, 0.0, 148.40000000000003, 58, 1161, 77.5, 308.49999999999994, 484.5999999999993, 1161.0, 1.3973799126637554, 39.54885371179039, 1.0739628820960698], "isController": false}, {"data": ["https://blazedemo.com/-1", 40, 0, 0.0, 136.10000000000002, 24, 1124, 63.5, 285.9, 1034.8499999999967, 1124.0, 1.3989437974329382, 114.73115141817928, 1.1011217780575666], "isController": false}, {"data": ["https://blazedemo.com/-0", 40, 0, 0.0, 252.09999999999994, 114, 1322, 206.0, 395.79999999999995, 474.0999999999999, 1322.0, 1.3818835072203413, 6.420090427002004, 1.0310146479651765], "isController": false}, {"data": ["Choose Specific flight", 40, 0, 0.0, 359.47499999999997, 194, 1352, 248.0, 697.6999999999998, 838.2499999999997, 1352.0, 1.4163804397861266, 10.622300024786657, 7.646241280407918], "isController": true}, {"data": ["https://blazedemo.com/confirmation.php-5", 40, 0, 0.0, 94.475, 51, 601, 59.0, 288.19999999999993, 309.65, 601.0, 1.4288776166321353, 0.2448906462099021, 1.2907341751803958], "isController": false}, {"data": ["https://blazedemo.com/confirmation.php-4", 40, 0, 0.0, 81.85000000000001, 50, 326, 56.0, 272.6999999999997, 311.9, 326.0, 1.428775539362766, 0.24752419988569796, 1.29064196670953], "isController": false}, {"data": ["https://blazedemo.com/confirmation.php-3", 40, 0, 0.0, 103.57500000000002, 48, 1204, 57.0, 262.0999999999997, 290.79999999999995, 1204.0, 1.4290307598871066, 0.24659153835161302, 1.2908725125933336], "isController": false}, {"data": ["https://blazedemo.com/confirmation.php-2", 40, 0, 0.0, 77.15, 50, 313, 58.0, 79.8, 290.79999999999995, 313.0, 1.4294903866771496, 0.24653125223357875, 1.28849572939747], "isController": false}, {"data": ["https://blazedemo.com/confirmation.php-1", 40, 0, 0.0, 39.1, 10, 250, 17.0, 215.59999999999968, 249.7, 250.0, 1.4310758112411006, 0.36335909269793565, 1.2647691495831992], "isController": false}, {"data": ["https://blazedemo.com/confirmation.php-0", 40, 0, 0.0, 185.17499999999998, 124, 693, 166.0, 211.0, 439.249999999999, 693.0, 1.4240449998219944, 8.03876183737406, 1.4309983445476877], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1120, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
