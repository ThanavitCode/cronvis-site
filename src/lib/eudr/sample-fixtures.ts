export const BLANK_EUDR_INTAKE_CSV =
  "ProducerName,ProducerCountry,ProductionPlace,Area,lon,lat\n";

export const EUDR_COMPANION_HARVEST_CSV =
  "Plot_ID,ProducerName,ProductionPlace,CN_Code,HarvestDateStart,HarvestDateEnd,DDS_Reference,Verification_Number\n";

export const SAMPLE_EUDR_CSV = `ProducerName,ProducerCountry,ProductionPlace,Area,lon,lat
Lanna Arabica Co-op,TH,Chiang Mai Plot A,2.4,98.985300,18.788300
Tay Nguyen Highlands,VN,Dak Lak Plot B,3.1,108.037800,12.666700
Java Robusta Group,ID,Village Pin C (4-dec blocked),1.8,110.3695,-7.7956
Sabah Estate Sdn,MY,Block D (>4ha point blocked),12.5,116.073500,5.980400
`;

export const SAMPLE_EUDR_KML = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <Placemark>
      <name>Chiang Rai Smallholder 01</name>
      <ExtendedData>
        <Data name="ProducerName"><value>Northern Arabica Co-op</value></Data>
        <Data name="ProducerCountry"><value>TH</value></Data>
        <Data name="Area"><value>1.9</value></Data>
      </ExtendedData>
      <Point>
        <coordinates>99.832500,19.910500,0</coordinates>
      </Point>
    </Placemark>
    <Placemark>
      <name>Cerrado Block 02</name>
      <ExtendedData>
        <Data name="ProducerName"><value>Cerrado Soy Ltda</value></Data>
        <Data name="ProducerCountry"><value>BR</value></Data>
        <Data name="Area"><value>8.2</value></Data>
      </ExtendedData>
      <Polygon>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>
              -46.633308,-15.794229,0 -46.630738,-15.794229,0 -46.630738,-15.791529,0 -46.633308,-15.791529,0 -46.633308,-15.794229,0
            </coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>
  </Document>
</kml>`;
