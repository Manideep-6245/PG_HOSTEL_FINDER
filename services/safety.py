def calculate_safety_score(pg):
    """
    Score a PG listing out of 100 based on amenities and reviews.
    """
    score = 0
    amenity_names = [a.name.lower() for a in pg.amenities]

    # Infrastructure & security points
    if any('cctv' in a for a in amenity_names):
        score += 20
    if any('security' in a or 'guard' in a for a in amenity_names):
        score += 15
    if any('fire' in a for a in amenity_names):
        score += 10
    if any('warden' in a for a in amenity_names):
        score += 10
    if any('wifi' in a or 'wi-fi' in a for a in amenity_names):
        score += 5
    if any('power backup' in a or 'generator' in a for a in amenity_names):
        score += 5
    if any('water purifier' in a or 'aquaguard' in a for a in amenity_names):
        score += 5

    # Review sentiment & rating boost (up to 30 pts)
    if pg.reviews:
        avg_sentiment = sum(r.sentiment_score for r in pg.reviews) / len(pg.reviews)
        avg_rating = sum(r.rating for r in pg.reviews) / len(pg.reviews)
        score += int((avg_sentiment + 1) / 2 * 15)
        score += int((avg_rating - 1) / 4 * 15)

    return min(round(score, 1), 100)
