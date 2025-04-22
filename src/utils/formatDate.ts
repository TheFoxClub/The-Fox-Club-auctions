function formatDate(inputDate: string): string {
    const months: string[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
    const date: Date = new Date(inputDate);
    
    const month: string = months[date.getUTCMonth()];
    const day: number = date.getUTCDate();
    const year: number = date.getUTCFullYear();
    const hours: number = date.getUTCHours();
    const minutes: string = (date.getUTCMinutes() < 10 ? '0' : '') + date.getUTCMinutes();
  
    const period: string = hours < 12 ? "AM" : "PM";
    const hour: number = hours % 12 || 12; // Convert to 12-hour format
    
    const formattedDate: string = `${month} ${day}, ${year}, ${hour}:${minutes} ${period} UTC`;
    
    return formattedDate;
  }

  export {formatDate}