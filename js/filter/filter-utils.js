export class FilterUtils {
	static getEscapedFilterValue (str) {
		return str.replace(/[\\|]/g, "\\$&");
	}

	static getUnescapedFilterValue (str) {
		return str.replace(/\\([\\|])/g, "$1");
	}
}
