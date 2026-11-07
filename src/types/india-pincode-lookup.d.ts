declare module "india-pincode-lookup" {
  export interface PincodeRecord {
    officeName: string;
    pincode: number | string;
    taluk: string;
    districtName: string;
    stateName: string;
  }

  export function lookup(pincode: string | number): PincodeRecord[];
}

