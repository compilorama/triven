const dateService = require('./date');

describe('Date Service', () => {
  let originalDateNowMethod = Date.now;

  function mockDate(year, month, day){
    Date.now = jest.fn(() => {
      const date = new Date(year, month, day);
      return date.getTime();
    });
  }

  afterAll(() => {
    Date.now = originalDateNowMethod;
  });

  it('should build today ISO date not appending leading zero to month or day by default', () => {
    mockDate(2021, 9, 15);
    expect(dateService.buildTodayISODate()).toEqual('2021-10-15');
  });

  it('should format date as day/month/year as default', () => {
    const date = '2021-06-18';
    expect(dateService.format(date)).toEqual('18/06/2021');
  });

  it('should return date as empty string if no ISO date string has been given', () => {
    expect(dateService.format()).toEqual('');
  });
});
